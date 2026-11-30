import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { SnackbarService } from '../services/snackbar.service';
import { MatDialogRef } from '@angular/material/dialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { GlobalConstants } from '../shared/global-constants';
import { error } from 'console';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent implements OnInit {
  signupForm: any=FormGroup;
  responseMessage:any;

  constructor(private formBuilder: FormBuilder,
    private router:Router,
    private userService:UserService,
    private snackbarService:SnackbarService,
    private dialogRef:MatDialogRef<SignupComponent>,
    private ngxService:NgxUiLoaderService){

    }

  ngOnInit(): void {
    this.signupForm = this.formBuilder.group({
      name:[null,[Validators.required,Validators.pattern(GlobalConstants.nameRegex)]],
      email:[null,[Validators.required, Validators.pattern(GlobalConstants.emailRegex)]],
      // contactNumber:[null, Validators.required, Validators.pattern(GlobalConstants.contactNumberRegex)],
      contactNumber:[null,[Validators.required, Validators.pattern(GlobalConstants.contactNumberRegex)]],
      password:[null,[Validators.required]],
    })
  }

  handleSubmit(){
    this.ngxService.start();//to display the loader
    var formData= this.signupForm.value;
    var data={
      name:formData.name,
      email:formData.email,
      contactNumber:formData.contactNumber,
      password:formData.password
    }

    //Calling API
    this.userService.signup(data).subscribe((response:any)=>{
      this.ngxService.stop();//In handleSubmit() you called this.ngxService.start() before the API call, which shows a full-screen loading spinner (from the ngx-ui-loader library). The spinner stays on screen until you stop it. Once the response arrives, stop() hides it. Without this line, the spinner would keep spinning forever.
      this.dialogRef.close();//The signup form is opened as a popup (an Angular Material dialog, MatDialogRef). After a successful signup there's no reason to keep the popup open, so close() dismisses it.
      this.responseMessage=response?.message;//Takes the message field from the server's response (for example "Successfully registered"). The ?. stops it from crashing if response is null.
      this.snackbarService.openSnackBar(this.responseMessage,"");//Shows that message in a small toast at the bottom of the screen (your custom snackbar service, built on Material's snackbar).
      this.router.navigate(['/']);//Sends the user to the home route /.
    },(error)=>{
      this.ngxService.stop();
      if(error.error?.message){
        this.responseMessage=error.error?.message;
      }else{
        this.responseMessage=GlobalConstants.genericError;
      }
      this.snackbarService.openSnackBar(this.responseMessage, GlobalConstants.error)

    })
    


  }

}
