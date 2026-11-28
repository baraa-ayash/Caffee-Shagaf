<?php

namespace App\Http\Controllers;
use App\Models\Product;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use App\Models\OrderItem;
class ProductController extends Controller
{
   public function index()
  {
     $products = Product::with('category')->get();
     $products->transform(function ($product) {
     $product->image_url = $product->image
            ? asset('storage/' . $product->image)
            : null;

        return $product;
      });
     return response()->json($products);
    }
    
    public function show($id)
   {
     $product = Product::with('category')->findOrFail($id);

     $product->image_url = $product->image
        ? asset('storage/' . $product->image)
        : null;

      return response()->json($product);
    }

    public function store(Request $request){
        $validated=$request->validate(['name'=>'required|string|max:250',
     'description'=>'nullable|string|max:250',
     'price'=>'required|numeric|min:0',
     'category_id'=>'required|integer|exists:categories,id',
     'image'=>'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
      'is_available'=>'boolean|sometimes'
        ]);
        if($request->hasFile('image')){
            $validated['image']=$request->file('image')->store('products','public');
        }
        $product=Product::create($validated);
        return response()->json($product,201);
    }
    public function update(Request $request,$id){
        $validated=$request->validate(['name'=>'sometimes|string|max:250',
        'price'=>'sometimes|numeric|min:0',
        'description'=>'sometimes|string|max:250|nullable',
        'image'=>'sometimes|nullable|image|mimes:jpeg,jpg,png,webp|max:2048',
        'is_available'=>'sometimes|boolean',
        'category_id'=>'sometimes|integer|exists:categories,id']);
        $product=Product::findOrFail($id);
        if($request->hasFile('image')){
            if($product->image){
                Storage::disk('public')->delete($product->image);
            }
            $validated['image']=$request->file('image')->store('products','public');
        }
        $product->update($validated);
        return response()->json($product,200);
    }
    public function destroy($id){
        $product=Product::findOrFail($id);
        $isUsedInOrder=OrderItem::where('product_id',$product->id)->exists();
        if ($isUsedInOrder){
            return response()->json([
                'message'=>'cannot delete this product because it is linked to previouse orders.'
            ],422);
        }
        $image=$product->image;
        $product->delete();
        if($image){
            Storage::disk('public')->delete($image);
        }
        return response()->json(['message'=>'product deleted successfully'],200);
    }
}
