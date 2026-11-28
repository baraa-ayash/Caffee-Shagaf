<?php

namespace App\Http\Controllers;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class OrderController extends Controller
{
    public function store(Request $request){
        $validator=Validator::make($request->all(),[
            'order_type'=>'required|in:dine_in,takeaway,delivery',
            'customer_name'=>'required_if:order_type,delivery|nullable|string|max:255',
            'phone'=>'required_if:order_type,delivery|nullable|string|max:20',
            'address'=>'required_if:order_type,delivery|nullable|string',
            'table_number'=>'required_if:order_type,dine_in|nullable|integer|min:1',
            'items'=>'required|array|min:1',
            'items.*.product_id'=>'required|exists:products,id',
            'items.*.quantity'=>'required|integer|min:1',
        ]); 
        if ($validator->fails()){
            return response()->json([
                'errors'=>$validator->errors()
            ],422);
        }
        $data=$validator->validated();
        try{
            $order=DB::transaction(function() use ($data){
                $deliveryFee=$data['order_type']==='delivery'?5:0;
                $order=Order::create([
                    'order_type'=>$data['order_type'],
                    'customer_name'=>$data['customer_name'] ?? null,
                    'phone'=>$data['phone'] ?? null,
                    'address'=>$data['address'] ?? null,
                    'table_number'=>$data['table_number'] ?? null,
                    'delivery_fee'=>$deliveryFee,
                    'total_price'=>0,
                    'status'=>'pending',
                ]);
                $totalPrice=0;
                foreach($data['items'] as $item){
                    $product=Product::findOrFail($item['product_id']);
                    if(!$product->is_available){
                        throw new \Exception("Product {$product->name} is not available.");
                    }
                    $itemTotal=$product->price*$item['quantity'];
                    $totalPrice +=$itemTotal;
                    $order->items()->create([
                        'product_id'=>$product->id,
                        'quantity'=>$item['quantity'],
                        'price'=>$product->price,
                    ]);
                }
                $order->update(['total_price'=>$totalPrice+$deliveryFee,]);
                return $order;
            } );
        } catch (\Exception $e){
            return response()->json([
                'message'=>'Failed to create order',
                'error'=>$e->getMessage()
            ],500);
        }
        return response()->json([
            'message'=>'Order created successfully',
            'order'=> $order->load('items.product')
        ],201);
    }

    public function index(){
        $orders=Order::with('items.product')->latest()->get();
        return response()->json([
            'orders'=>$orders
        ]);
    }
    public function show($id){
        $order=Order::with('items.product')->findOrFail($id);
        return response()->json([
            'order'=>$order
        ]);
    }
    public function update(Request $request,$id){
        $order=Order::findOrFail($id);
        $validated=$request->validate([
            'status'=>'required|in:pending,preparing,ready,completed,cancelled',
        ]);
        $order->update([
            'status'=>$validated['status'],
        ]);
        return response()->json([
            'message'=>'Order updated successfully',
            'order'=>$order
        ]);
    }
    public function destroy($id){
        $order=Order::findOrFail($id);
        $order->delete();
        return response()->json([
            'message'=>'order deleted successfully'
        ]);
    }
}
