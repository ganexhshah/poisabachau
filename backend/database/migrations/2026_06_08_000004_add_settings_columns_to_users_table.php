<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar')->nullable()->after('email');
            $table->string('phone')->nullable()->after('avatar');
            $table->date('dob')->nullable()->after('phone');
            $table->string('currency')->default('inr')->after('dob');
            $table->string('timezone')->default('ist')->after('currency');
            
            $table->string('default_page')->default('dashboard')->after('timezone');
            $table->string('date_format')->default('dd-mmm')->after('default_page');
            $table->string('language')->default('en')->after('date_format');
            $table->string('number_format')->default('in')->after('language');
            
            $table->boolean('emoji_icons')->default(true)->after('number_format');
            $table->boolean('dark_mode')->default(false)->after('emoji_icons');
            $table->boolean('animations')->default(true)->after('dark_mode');
            $table->boolean('compact_view')->default(false)->after('animations');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'avatar',
                'phone',
                'dob',
                'currency',
                'timezone',
                'default_page',
                'date_format',
                'language',
                'number_format',
                'emoji_icons',
                'dark_mode',
                'animations',
                'compact_view'
            ]);
        });
    }
};
