<?php

namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function login(Request $request){
        $credentails=$request->validate([
            'email'=>'required|email',
            'password'=>'required|string'
        ]);
        $user=User::where('email',$credentails['email'])->first();
        if(!$user||! Hash::check($credentails['password'],
        $user->password
        )){
            return response()->json([
                'message'=>'Invalid email or password'
            ],401);
        }
        $token=$user->createToken('admin-token')->plainTextToken;
        return response()->json([
            'message'=>'Login successfull',
            'user'=>$user,
            'token'=>$token
        ],200);
    }
    public function logout(Request $request){
        $request->user()->currentAccessToken()->delete();
        return response()->json([
            'message'=>'Logout successfull'
        ],200);
    }
}
