<?php

namespace App\Http\Requests;

use App\Models\Inquiry;
use Illuminate\Validation\Rule;

class InquiryStatusRequest extends ManageContentRequest
{
    public function rules(): array
    {
        return ['status' => ['required', Rule::in(Inquiry::STATUSES)]];
    }
}
