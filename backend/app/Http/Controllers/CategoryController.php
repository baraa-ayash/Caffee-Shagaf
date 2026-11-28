<?php

namespace App\Http\Controllers;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(){
        return 
        Category::with('products')->get();
    }
    public function show($id){
        return 
        Category::findOrFail($id);
    }
    public function store(Request $request){
       $validated= $request->validate([
            'name'=>'required|string|max:250',
            'description'=>'nullable|string|max:250',
            'is_available'=>'required|boolean',
        ]);
        $category=Category::create($validated);
        return response()->json($category,201);
    }
    public function update(Request $request,$id){
         $validated=$request->validate([
            'name'=>'sometimes|string|max:250',
            'description'=>'sometimes|nullable|string|max:250',
            'is_available'=>'required|boolean',
        ]);
        $category=Category::findOrFail($id);
        $category->update($validated);
        return response()->json($category,200);
    }
     public function destroy($id){
        $category=Category::findOrFail($id);
        $category->delete();
        return response()->json(['message'=>'category deleted successfully'],200);
    }
}
