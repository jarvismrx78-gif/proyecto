import { Component, computed, inject, input, output, signal } from '@angular/core';
import { UsuarioModel } from '../../../models/usuario.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FirebaseService, PATHFireBase } from '../../../services/firebase.service';
import { v4 as uuidv4 } from 'uuid';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-form-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PanelModule, ButtonModule],
  templateUrl: './form-user.component.html',
  styleUrls: ['./form-user.component.css']
})
export class FormUserComponent {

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
  async guardar(){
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
    try{
      if(this.editando()){
        //editando
        await this.dbFire.edit(PATHFireBase.Usuarios, this.data()?.id??'',data_);
        this.salir.emit(true);
      }
      else{
        //nuevo
        const uid=uuidv4();
        await this.dbFire.add(PATHFireBase.Usuarios,uid,data_);
        this.salir.emit(true);
      }
    }catch(e:any){
      this.error.set('No se pudo guardar. ' + (e?.message || ''));
      return;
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
