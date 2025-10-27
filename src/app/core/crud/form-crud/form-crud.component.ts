import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { UsuarioModel } from '../../../models/usuario.model';
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';
@Component({
  selector: 'app-form-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-crud.component.html',
  styleUrls: ['./form-crud.component.css']
})
export class FormCrudComponent {
  salir = output<boolean>();
  data = input<UsuarioModel | null>();
  fb = inject(FormBuilder);
  datosFormGroup = this.fb.group({
    name: [this.data()?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.data()?.email ?? '', [Validators.required, Validators.email]],
    username: [this.data()?.username ?? '', [Validators.required, Validators.minLength(3)]],
    password: [this.data()?.password ?? '', [Validators.required, Validators.minLength(3)]],
    tipoUsuario: [this.data()?.tipoUsuario ?? '', [Validators.required, Validators.minLength(3)]],
  });
  ngOnInit(){
    this.datosFormGroup.setValue({
      name: this.data()?.name ?? '',
      email: this.data()?.email ?? '',
      username: this.data()?.username ?? '',
      password: this.data()?.password ?? '',
      tipoUsuario: this.data()?.tipoUsuario ?? '',
    });
  }

  error = signal<string>('');
  editando=computed(()=>{
    return !!this.data()?.id;

  })
  dbFire = inject(FirebaseService);
  enviar(){
    // cuando el formulario se envía por submit, delegamos a guardar
    this.guardar();
  }
  guardar(){
    Object.keys(this.datosFormGroup.controls).forEach(key=>{
      this.datosFormGroup.get(key)?.markAsTouched();
    })
    if(this.datosFormGroup.invalid){
      this.error.set('Corregir los errores');
      return;
    }
    const data_ = {
      name: this.datosFormGroup.value.name,
      email: this.datosFormGroup.value.email,
      username: this.datosFormGroup.value.username,
      password: this.datosFormGroup.value.password,
      tipoUsuario: this.datosFormGroup.value.tipoUsuario,
    }
    if(this.editando()){
      //editando
      this.dbFire.edit(PATHFireBase.Usuarios, this.data()?.id??'',data_);
      this.salir.emit(true);
    }
    else{
      //nuevo
      const uid=uuidv4();
      this.dbFire.add(PATHFireBase.Usuarios,uid,data_);
    }
  }
  onSalir(){
   this.salir.emit(true);
  }
  hasError(field:string){
    const control = this.datosFormGroup.get(field);
    return !!(control && control.invalid && control.touched)
  }
  getErrorMessage(field:string):string{
    const control1 = this.datosFormGroup.get(field);
    if(!control1?.errors)
      return '';
    if(control1?.errors['required'])
      return 'Este campo es obligatorio';
    if(control1?.errors['email'])
      return 'Este campo no es un email valido';
    if(control1?.errors['minlength'])
      return 'Este campo debe tener un minimo de '+control1.errors['minlength'].requiredLength;
    return '';
  }
}
