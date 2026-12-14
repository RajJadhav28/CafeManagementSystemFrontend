import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { MatDialogRef } from '@angular/material/dialog';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { SnackbarService } from '../services/snackbar.service';
import { GlobalConstants } from '../shared/global-constants';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  loginForm:any = FormGroup;
  responseMessage:any;

  constructor(private formBuilder: FormBuilder,
    private router: Router,
    private userService:UserService,
    public dialogRef: MatDialogRef<LoginComponent>,
    private ngxService: NgxUiLoaderService,
    private snackbarService: SnackbarService
  ) { }

  ngOnInit(): void {
    this.loginForm= this.formBuilder.group({
      email:[null, [Validators.required, Validators. pattern(GlobalConstants.emailRegex)]],
      password:[null, Validators.required]
    })
  }

  handleSubmit(){
    this.ngxService.start();
    var formData = this.loginForm.value;
    var data={
      email: formData.email,
      password: formData.password
    }
    this.userService.login(data).subscribe((response:any)=>{
      this.ngxService.stop();
      this.dialogRef.close();
      localStorage.setItem('token', response.token);//stores the token
      this.router.navigate(['/cafe/dashboard']);
    },(error)=>{ 
      this.ngxService.stop();//Hides the loading spinner. You started it before the request, so you must stop it here too, otherwise the spinner stays forever
      if(error.error?.message){
        this.responseMessage= error.error?.message;//If the backend sent a message (for example { "message": "Email already exists" }), use that.
      }else{
        this.responseMessage= GlobalConstants.genericError;//If not (server down, network issue, unexpected error), use a default message stored in GlobalConstants.genericError, such as "Something went wrong. Please try again later."
      }
      this.snackbarService.openSnackBar(this.responseMessage, GlobalConstants.error)//Shows a small popup (snackbar) at the bottom of the screen with that message. GlobalConstants.error is usually just the type, so the snackbar can be styled as an error (red).
    })
  }

}
