import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FromBoleComponent } from './from-bole.component';

describe('FromBoleComponent', () => {
  let component: FromBoleComponent;
  let fixture: ComponentFixture<FromBoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FromBoleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FromBoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
