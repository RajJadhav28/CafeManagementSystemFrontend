import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';// checks whether the token exists in localStorage.
import { ActivatedRouteSnapshot, Router } from '@angular/router';//provides route information, including data.expectedRole.
import { SnackbarService } from './snackbar.service';//displays unauthorized-access messages.
import jwt_decode from 'jwt-decode';//decodes the JWT payload.
import { GlobalConstants } from '../shared/global-constants';//stores snackbar messages and error types.

@Injectable({
  providedIn: 'root'
})
export class RouteGuardService {
// call auth service over here
  constructor(public auth: AuthService,
    public router: Router,
    private snackbarService: SnackbarService
  ) { }

  canActivate(route: ActivatedRouteSnapshot):boolean{
    
    let expectedRoleArray = route.data;
    expectedRoleArray = expectedRoleArray.expectedRole;

    const token: any= localStorage.getItem('token');
    var tokenPayload:any;
    try{
      tokenPayload= jwt_decode(token)// we got the token
    }catch(err){
      localStorage.clear();
      this.router.navigate(['/']);// we do not have the token
    }

    let checkRole= false;

    for(let i=0; i<expectedRoleArray.length;i++){// if we got the token down it will check if the value is admin or user
      if(expectedRoleArray[i] == tokenPayload.role){
        checkRole= true;
      }
    }
    if(tokenPayload.role == 'user' || tokenPayload.role == 'admin'){
      if(this.auth.isAuthenticated() && checkRole){
        return true;
      }
      this.snackbarService.openSnackBar(GlobalConstants.unauthorized, GlobalConstants.error);
      this.router.navigate(['/cafe/dashboard']);// as we have the token navigate it here
      return false;
    }else{
  this.router.navigate(['/']);
  localStorage.clear();
  return false;
  }
  }
}
