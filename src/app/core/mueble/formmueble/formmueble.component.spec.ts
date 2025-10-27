import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormmuebleComponent } from './formmueble.component';

describe('FormmuebleComponent', () => {
  let component: FormmuebleComponent;
  let fixture: ComponentFixture<FormmuebleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormmuebleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormmuebleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
