import { Component } from '@angular/core';
import { GoogleAuthProvider, signInAnonymously, signInWithPopup } from 'firebase/auth';
import { collection, doc, setDoc } from 'firebase/firestore';
import { Router } from '@angular/router';

import { FirebaseService } from 'src/app/services/firebase.service';
import { UserDetailsService } from 'src/app/services/user-details.service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.css']
})
export class WelcomeComponent {
  constructor(
    private router: Router,
    private firebase: FirebaseService,
    private userDetails: UserDetailsService
  ) {}

  async continueAsGuest(): Promise<void> {
    try {
      const result = await signInAnonymously(this.firebase.auth);
      const user = result.user;
      const profile = {
        displayName: 'Guest ' + user.uid.slice(0, 6).toUpperCase(),
        email: '',
        photoURL: ''
      };

      this.userDetails.setUser(profile, user.uid, true);

      await setDoc(doc(collection(this.firebase.db, 'users'), user.uid), {
        name: profile.displayName,
        email: '',
        pic: '',
        id: user.uid,
        isGuest: true
      }, { merge: true });

      await this.router.navigate(['chat']);
    } catch (error: any) {
      console.error('Guest sign-in failed:', error);
      alert(error?.message || 'Unable to start a guest session. Please try again.');
    }
  }

  async login(): Promise<void> {
    try {
      const result = await signInWithPopup(
        this.firebase.auth,
        new GoogleAuthProvider()
      );
      const user = result.user;
      const profile = user.providerData[0];

      this.userDetails.setUser(profile, user.uid, false);

      await setDoc(doc(collection(this.firebase.db, 'users'), user.uid), {
        name: profile.displayName,
        email: profile.email,
        pic: profile.photoURL,
        id: user.uid,
        isGuest: false
      }, { merge: true });

      await this.router.navigate(['chat']);
    } catch (error: any) {
      console.error('Google sign-in failed:', error);
      alert(error?.message || 'Unable to sign in. Please try again.');
    }
  }
}
