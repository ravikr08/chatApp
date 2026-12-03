import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { Router } from '@angular/router';

import { FirebaseService } from 'src/app/services/firebase.service';
import { UserDetailsService } from 'src/app/services/user-details.service';

@Component({
  selector: 'app-chat-room',
  templateUrl: './chat-room.component.html',
  styleUrls: ['./chat-room.component.css']
})
export class ChatRoomComponent {
  srch: FormGroup;
  msg: FormGroup;
  grp: FormGroup;
  users: any = [];
  contacts: any = [];
  isSearching = false;
  searchResults: any = [];
  user: any = {};
  activeUser: any = {};
  allConvId: any = [];
  activeConvId: any;
  badgeCount: any = {};
  badgeId: any = [];
  groupShow = false;
  groups: any = [];
  mainList: any = [];
  mainMsgList: any = {};
  i = 0;
  timer: any;
  temp: any = [];

  private get db() {
    return this.firebase.db;
  }

  constructor(
    private fb: FormBuilder,
    private firebase: FirebaseService,
    public ud: UserDetailsService,
    private router: Router
  ) {
    this.msg = this.fb.group({ msgInp: [''] });
    this.srch = this.fb.group({ srchInp: [''] });
    this.grp = this.fb.group({
      grpName: [''],
      members: ['']
    });

    onAuthStateChanged(this.firebase.auth, (authUser) => {
      if (!authUser) {
        this.router.navigate(['']);
        return;
      }

      const profile = authUser.providerData[0] || {
        displayName: authUser.displayName || (authUser.isAnonymous ? 'Guest ' + authUser.uid.slice(0, 6).toUpperCase() : 'User'),
        email: authUser.email || '',
        photoURL: authUser.photoURL || ''
      };
      if (!profile) {
        this.router.navigate(['']);
        return;
      }

      this.ud.setUser(profile, authUser.uid, authUser.isAnonymous);
      this.user = this.ud.getUser();
      this.activeUser = this.user;

      this.getUsers();
      this.getContacts();

      const conversations = query(collection(this.db, 'convId'));
      onSnapshot(conversations, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type !== 'added') return;

          const data = change.doc.data();
          const conversationId = change.doc.id;
          this.allConvId.push(conversationId);

          if (!data['members']?.includes(this.user.id)) return;

          if (conversationId.includes('group')) {
            this.addGroup(conversationId, data).then(() => {
              this.sync(conversationId);
            });
          } else {
            this.getNewContact(conversationId).then(() => {
              this.sync(conversationId);
            });
          }
        });
      });
    });
  }

  getUsers() {
    const q = query(collection(this.db, 'users'));
    onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      const ids: string[] = [];
      snapshot.forEach((userDoc) => {
        list.push(userDoc.data());
        ids.push(userDoc.id);
      });
      this.users = ids;
      this.mainList = list;
    });
  }

  getBadgeCount() {
    const q = query(collection(this.db, `users/${this.user.id}/badgeCount`));
    onSnapshot(q, (snapshot) => {
      const counts: any = {};
      snapshot.forEach((item) => {
        counts[item.id] = item.data()['value'];
      });
      this.badgeCount = counts;
      this.badgeId = Object.keys(counts);
    });
  }

  sync(convId: any) {
    this.badgeCount[convId] = 0;
    const messages = query(collection(this.db, `message/${convId}/messages`));

    onSnapshot(messages, (snapshot) => {
      const changedMessages = snapshot.docChanges()
        .filter((change) => change.type === 'added')
        .map((change) => change.doc.data());

      if (!changedMessages.length) return;

      if (this.mainMsgList[convId]) {
        changedMessages.forEach((message: any) => {
          if (convId !== this.activeConvId) {
            this.badgeCount[convId] = (this.badgeCount[convId] || 0) + 1;
            const badgeRef = collection(this.db, `users/${this.user.id}/badgeCount`);
            setDoc(doc(badgeRef, convId), { value: this.badgeCount[convId] });
          }
          this.mainMsgList[convId].push(message);
        });
      } else {
        this.mainMsgList[convId] = changedMessages;
      }

      this.setScreen(convId);
    });

    this.getBadgeCount();
  }

  getContacts() {
    const q = query(collection(this.db, `users/${this.user.id}/contacts`));
    onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((contact) => {
        list.push(contact.data()['contactDetails']);
      });
      this.contacts = list;
    });
  }

  send() {
    const message = this.msg.value.msgInp?.trim() || '';
    if (!message || !this.activeConvId) return;

    const timestamp = Date.now();
    const messages = collection(this.db, `message/${this.activeConvId}/messages`);

    this.setVal(message, timestamp, messages, 'user');
    this.msg.reset();
  }

  setVal(message: any, timestamp: any, messages: any, senderType: any) {
    return setDoc(doc(messages, String(timestamp)), {
      msg: message,
      sender: this.user.id,
      name: this.user.name,
      reciever: this.activeUser.id,
      imgPath: ''
    });
  }

  append(el: any, alignment: any, shade: any, msg: any, left: any, right: any, name: any, sender: any, img: any) {
    let imageMarkup = '';
    let profileMarkup = '';
    let nameMarkup = '';
    let messageMarkup = '';

    for (let i = 0; i < this.mainList.length; i++) {
      if (this.mainList[i].id?.includes(sender) && sender !== this.user.id) {
        profileMarkup = `<img src="${this.mainList[i].pic}" style="width:35px;height:35px;border-radius:35px;">`;
      }
    }

    if (name) {
      nameMarkup = `<li style="color:rgb(129,129,129);font-size:12px;display:block;margin:10px 0 0 10px;">${name}</li>`;
    }

    // Continue displaying images from older conversations, but new image uploads are disabled.
    if (img) {
      imageMarkup = `<img style="width:300px;height:180px;margin-top:10px;border:solid grey 1px" src="${img}">`;
    }

    if (msg) {
      messageMarkup = `<span style="background-color:rgb(${shade},${shade},${shade});padding:10px;display:flex;align-items:center;max-width:450px;min-width:60px;width:fit-content;border-radius:${right}px 10px ${left}px 10px;">${msg}</span>`;
    }

    el.innerHTML += `<div style="width:100%;height:fit-content;display:flex;align-items:center;justify-content:flex-${alignment};margin:0 0 0 ${left}px;">
      <div style="position:relative;right:10px;bottom:0;">${profileMarkup}</div>
      <div>
        ${nameMarkup}
        <p style="display:flex;flex-direction:column;align-items:flex-${alignment};line-height:1;margin:0;box-sizing:border-box;min-height:45px;">
          ${imageMarkup}
          ${messageMarkup}
        </p>
      </div>
    </div>`;
    el.scrollTop = el.scrollHeight;
  }

  activeUsr(usr: any) {
    this.deactiveAll().then(() => {
      const userElement = document.getElementById(usr.id);
      this.activeUser = usr;
      userElement?.classList.add('active');

      if (usr.id.includes('group')) {
        this.activeConvId = usr.id;
      } else if (this.activeUser.id > this.user.id) {
        this.activeConvId = this.activeUser.id.slice(0, 7) + this.user.id.slice(0, 7);
      } else {
        this.activeConvId = this.user.id.slice(0, 7) + this.activeUser.id.slice(0, 7);
      }

      this.setScreen(this.activeConvId);
      this.badgeCount[this.activeConvId] = 0;

      const badgeRef = collection(this.db, `users/${this.user.id}/badgeCount`);
      setDoc(doc(badgeRef, this.activeConvId), { value: 0 });

      if (!usr.id.includes('group') && !this.allConvId.includes(this.activeConvId)) {
        const conversations = collection(this.db, 'convId');
        setDoc(doc(conversations, this.activeConvId), {
          members: [this.user.id, this.activeUser.id]
        });
      }
    });
  }

  async deactiveAll() {
    for (let i = 0; i < this.contacts.length; i++) {
      document.getElementById(this.contacts[i].id)?.classList.remove('active');
    }
  }

  setScreen(id: any) {
    setTimeout(() => {
      const element: any = document.getElementById('chat-screen');
      if (!element || id !== this.activeConvId || this.activeUser.id === this.user.id) return;

      element.innerHTML = '';
      const messages = this.mainMsgList[id] || [];

      for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        if (!id.includes('group')) {
          if (message.reciever === this.user.id) {
            this.append(element, 'start', 220, message.msg, 10, 0, message.name, message.sender, message.imgPath);
          } else if (message.sender === this.user.id) {
            this.append(element, 'end', 240, message.msg, 0, 10, '', message.sender, message.imgPath);
          }
        } else if (message.reciever === id && message.sender !== this.user.id) {
          this.append(element, 'start', 220, message.msg, 10, 0, message.name, message.sender, message.imgPath);
        } else if (message.sender === this.user.id) {
          this.append(element, 'end', 240, message.msg, 0, 10, '', message.sender, message.imgPath);
        }
      }
    }, 10);
  }

  searchUser(input: any) {
    if (input.value !== '') {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.searchResults = this.mainList.filter((user: any) =>
          user.name?.toLowerCase().includes(input.value.toLowerCase())
        );
      }, 300);
    } else {
      this.searchResults = [];
    }
    return false;
  }

  addContact(user: any) {
    this.isSearching = false;
    const contacts = collection(this.db, `users/${this.user.id}/contacts`);
    return setDoc(doc(contacts, String(user.id)), { contactDetails: user });
  }

  async addGroup(groupId: any, details: any) {
    const contacts = collection(this.db, `users/${this.user.id}/contacts`);
    await setDoc(doc(contacts, String(groupId)), { contactDetails: details });
  }

  async getNewContact(convId: any) {
    const alreadyAdded = this.contacts.some((contact: any) =>
      convId.includes(contact.id.slice(0, 7))
    );
    if (alreadyAdded) return;

    const matchingUser = this.mainList.find((user: any) =>
      convId.includes(user.id.slice(0, 7)) && this.user.id !== user.id
    );
    if (matchingUser) await this.addContact(matchingUser);
  }

  checked(name: any, user: any) {
    const checkbox: any = document.getElementById(name);
    if (!checkbox) return false;

    if (!checkbox.checked) {
      this.temp.push(user.id);
      checkbox.checked = true;
    } else {
      this.temp = this.temp.filter((id: string) => id !== user.id);
      checkbox.checked = false;
    }
    return checkbox.checked;
  }

  async createGroup() {
    const groupName = this.grp.value.grpName?.trim();
    if (!groupName) return;

    const members = Array.from(new Set([...this.temp, this.user.id]));
    const groupId = 'group' + this.user.id.slice(0, 6) + Math.random().toString().slice(2, 8);
    const conversations = collection(this.db, 'convId');

    try {
      await setDoc(doc(conversations, groupId), {
        name: groupName,
        id: groupId,
        members
      });
      this.grp.reset();
      this.temp = [];
      this.groupShow = false;
    } catch (error) {
      console.error('Unable to create group:', error);
      alert('Unable to create group. Please try again.');
    }
  }
}
