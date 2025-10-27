import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dialog',
  standalone: true,
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css']
})
export class DialogComponent {
  @Input() texto = '¿Estás seguro del proceso?';
  @Output() confirm = new EventEmitter<boolean>();
  onYes(){
    this.confirm.emit(true);
  }
  onNo(){
    this.confirm.emit(false);
  }
}
