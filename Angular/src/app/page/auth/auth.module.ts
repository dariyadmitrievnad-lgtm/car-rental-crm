import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { AuthRoutingModule } from './auth-routing.module';
import { Auth } from './auth';
import { Login } from './login/login';
import { Register } from './register/register';
@NgModule({ declarations: [Auth, Login, Register], imports: [SharedModule, AuthRoutingModule] })
export class AuthModule {}
