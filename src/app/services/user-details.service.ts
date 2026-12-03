import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserDetailsService {
  user: any = {};

  getUser() {
    return this.user;
  }

  setUser(profile: any, id: string, isGuest = false) {
    this.user.id = id;
    this.user.name = profile.displayName || (isGuest ? 'Guest ' + id.slice(0, 6).toUpperCase() : 'User');
    this.user.email = profile.email || '';
    this.user.photoUrl = profile.photoURL || '';
    this.user.isGuest = isGuest;
  }
}
