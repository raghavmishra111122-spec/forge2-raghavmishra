<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\TicketReply;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class TicketReplyController extends Controller
{
    /**
     * Display a listing of replies for a ticket.
     *
     * @param Request $request
     * @param int $ticketId
     * @return JsonResponse
     * @throws ValidationException
     */
    public function index(Request $request, int $ticketId): JsonResponse
    {
        $ticket = Ticket::with(['replies.user', 'requester', 'assignee'])
            ->findOrFail($ticketId);

        $query = TicketReply::with('user')->where('ticket_id', $ticketId);

        // If the authenticated user is a customer, filter out internal replies
        $user = $request->user();
        if ($user && $user->role && $user->role->name === 'customer') {
            $query->where('is_internal', false);
        }

        $replies = $query->latest()->get();

        return response()->json([
            'ticket_id' => $ticketId,
            'replies' => $replies,
        ]);
    }

    /**
     * Store a newly created reply in storage.
     *
     * @param Request $request
     * @param int $ticketId
     * @return JsonResponse
     * @throws ValidationException
     */
    public function store(Request $request, int $ticketId): JsonResponse
    {
        $request->validate([
            'body' => ['required', 'string'],
            'is_internal' => ['sometimes', 'boolean'],
        ]);

        $ticket = Ticket::findOrFail($ticketId);

        $reply = TicketReply::create([
            'ticket_id' => $ticketId,
            'user_id' => $request->user()->id,
            'body' => $request->body,
            'is_internal' => $request->input('is_internal', false),
        ]);

        $reply->load('user');

        return response()->json([
            'reply' => $reply,
        ], 201);
    }
}