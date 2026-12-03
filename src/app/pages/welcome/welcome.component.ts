import { Component } from '@angular/core';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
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

  async login(): Promise<void> {
    try {
      const result = await signInWithPopup(
        this.firebase.auth,
        new GoogleAuthProvider()
      );
      const user = result.user;
      const profile = user.providerData[0];

      this.userDetails.setUser(profile, user.uid);

      await setDoc(doc(collection(this.firebase.db, 'users'), user.uid), {
        name: profile.displayName,
        email: profile.email,
        pic: profile.photoURL,
        id: user.uid
      });

      await this.router.navigate(['chat']);
    } catch (error: any) {
      console.error('Google sign-in failed:', error);
      alert(error?.message || 'Unable to sign in. Please try again.');
    }
  }
}
