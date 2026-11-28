<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable=[
        'order_type',
        'customer_name',
        'phone',
        'address',
        'table_number',
        'delivery_fee',
        'total_price',
        'status'
    ];
    public function items():HasMany
    {
        return
        $this->hasMany(OrderItem::class);
    }
}
