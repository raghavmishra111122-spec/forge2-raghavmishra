<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class TicketController extends Controller
{
    /**
     * List tickets with optional filters.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Ticket::with(['replies', 'tags', 'requester', 'assignee', 'organization']);

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by priority
        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }

        // Filter by assignee
        if ($request->filled('assignee_id')) {
            $query->where('assignee_id', $request->assignee_id);
        }

        // Search in subject and description
        if ($request->filled('query')) {
            $searchTerm = '%' . $request->query . '%';
            $query->where(function ($q) use ($searchTerm) {
                $q->where('subject', 'like', $searchTerm)
                  ->orWhere('description', 'like', $searchTerm);
            });
        }

        $perPage = (int) $request->get('per_page', 20);
        $perPage = max(1, min($perPage, 100)); // clamp between 1-100
        $paginated = $query->latest()->paginate($perPage);

        return response()->json([
            'tickets'      => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page'    => $paginated->lastPage(),
            'per_page'     => $paginated->perPage(),
            'total'        => $paginated->total(),
        ]);
    }

    /**
     * Store a new ticket.
     *
     * @param Request $request
     * @return JsonResponse
     * @throws ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'priority' => ['sometimes', 'in:low,medium,high,critical'],
            'assignee_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'status' => ['sometimes', 'in:open,in_progress,resolved,closed'],
        ]);

        $user = $request->user();

        $ticket = Ticket::create([
            'subject' => $request->subject,
            'description' => $request->description,
            'priority' => $request->input('priority', 'medium'),
            'status' => $request->input('status', 'open'),
            'assignee_id' => $request->assignee_id,
            'requester_id' => $user->id,
            'organization_id' => $user->organization_id,
        ]);

        $ticket->load(['replies', 'tags', 'requester', 'assignee', 'organization']);

        return response()->json([
            'ticket' => $ticket,
        ], 201);
    }

    /**
     * Display a single ticket.
     *
     * @param Ticket $ticket
     * @return JsonResponse
     */
    public function show(Ticket $ticket): JsonResponse
    {
        $ticket->load(['replies.user', 'tags', 'requester', 'assignee', 'organization']);

        return response()->json([
            'ticket' => $ticket,
        ]);
    }

    /**
     * Update a ticket.
     *
     * @param Request $request
     * @param Ticket $ticket
     * @return JsonResponse
     * @throws ValidationException
     */
    public function update(Request $request, Ticket $ticket): JsonResponse
    {
        $request->validate([
            'status' => ['sometimes', 'in:open,in_progress,resolved,closed'],
            'priority' => ['sometimes', 'in:low,medium,high,critical'],
            'assignee_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'subject' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'string'],
        ]);

        $ticket->update($request->only(['status', 'priority', 'assignee_id', 'subject', 'description']));

        $ticket->load(['replies', 'tags', 'requester', 'assignee', 'organization']);

        return response()->json([
            'ticket' => $ticket,
        ]);
    }

    /**
     * Claim a ticket (assign it to the authenticated user).
     *
     * @param Request $request
     * @param Ticket $ticket
     * @return JsonResponse
     */
    public function claim(Request $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();

        // Only agents or admins can claim tickets
        if ($user->role && !in_array($user->role->name, ['admin', 'agent'])) {
            return response()->json([
                'error' => 'Only agents or admins can claim tickets.',
            ], 403);
        }

        $ticket->update([
            'assignee_id' => $user->id,
        ]);

        $ticket->load(['replies', 'tags', 'requester', 'assignee', 'organization']);

        return response()->json([
            'ticket' => $ticket,
        ]);
    }

    /**
     * Assign a ticket to a specific user.
     *
     * @param Request $request
     * @param Ticket $ticket
     * @return JsonResponse
     * @throws ValidationException
     */
    public function assign(Request $request, Ticket $ticket): JsonResponse
    {
        $request->validate([
            'assignee_id' => ['required', 'exists:users,id'],
        ]);

        $assigneeId = $request->assignee_id;

        // Get the assignee to verify they are an agent or admin
        $assignee = User::with('role')->find($assigneeId);

        if (!$assignee || !$assignee->role || !in_array($assignee->role->name, ['admin', 'agent'])) {
            return response()->json([
                'error' => 'The assignee must be an admin or agent.',
            ], 422);
        }

        $ticket->update([
            'assignee_id' => $assigneeId,
        ]);

        $ticket->load(['replies', 'tags', 'requester', 'assignee', 'organization']);

        return response()->json([
            'ticket' => $ticket,
        ]);
    }
}