import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { CategoryService } from 'src/app/services/category.service';
import { SnackbarService } from 'src/app/services/snackbar.service';
import { GlobalConstants } from 'src/app/shared/global-constants';
import { CategoryComponent } from '../dialog/category/category.component';
 import { Router } from '@angular/router';

@Component({
  selector: 'app-manage-category',
  templateUrl: './manage-category.component.html',
  styleUrls: ['./manage-category.component.scss']
})
export class ManageCategoryComponent implements OnInit {

  displayedColumns:string[]=['name','edit'];
  dataSource:any;
  responseMessage:any;

  constructor(private categoryService:CategoryService,
    private ngxService:NgxUiLoaderService,
    private dialog:MatDialog,
    private snackbarService:SnackbarService,
     private router:Router
  ) { }

  ngOnInit(): void {
    this.ngxService.start();
    this.tableData();
  }

  tableData(){
    this.categoryService.getcategory().subscribe((response:any)=>{
      this.ngxService.stop();
      this.dataSource=new MatTableDataSource(response);
    },(error:any)=>{
      this.ngxService.stop();
      if(error.error?.message){
        this.responseMessage= error.error?.message;
      }else{
        this.responseMessage= GlobalConstants.genericError;
      }
      this.snackbarService.openSnackBar(this.responseMessage, GlobalConstants.error);
    })
  }

//   event: Event receives the input event.
// event.target as HTMLInputElement treats the event target as an input element.
// .value gets the text entered by the user.
// .trim() removes extra spaces at the beginning and end.
// .toLowerCase() makes filtering case-insensitive.
// this.dataSource.filter = filterValue updates Angular Material's table filter. MatTableDataSource then shows only matching rows.
  applyFilter(event:Event){
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter= filterValue.trim().toLowerCase();
  }

  handleAddAction() {
  const dialogConfig = new MatDialogConfig();
  dialogConfig.data = { action: 'Add' };
  dialogConfig.width = '850px';
    const dialogRef = this.dialog.open(CategoryComponent, dialogConfig);
  dialogRef.componentInstance.onAddCategory.subscribe(() => {
    this.tableData();
  });
}


handleEditAction(element: any) {
  const dialogConfig = new MatDialogConfig();
  dialogConfig.data = { action: 'Edit', data: element };
  dialogConfig.width = '850px';
  const dialogRef = this.dialog.open(CategoryComponent, dialogConfig);
  this.router.events.subscribe(() => {
    dialogRef.close();
  });
    const sub = dialogRef.componentInstance.onEditCategory.subscribe(() => {
    this.tableData();
  });
}
}
