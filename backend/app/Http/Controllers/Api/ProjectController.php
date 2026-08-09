<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Project::query();

        $search = $request->string('search')->trim()->toString();

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('client_name', 'like', "%{$search}%")
                    ->orWhere('project_name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $status = $request->string('status')->trim()->toString();
        $allowedStatuses = ['planning', 'in_progress', 'on_hold', 'completed'];

        if (in_array($status, $allowedStatuses, true)) {
            $query->where('status', $status);
        }

        $priority = $request->string('priority')->trim()->toString();
        $allowedPriorities = ['low', 'medium', 'high'];

        if (in_array($priority, $allowedPriorities, true)) {
            $query->where('priority', $priority);
        }

        $allowedSorts = [
            'project_name',
            'client_name',
            'status',
            'priority',
            'start_date',
            'due_date',
            'created_at',
        ];

        $sortBy = $request->string('sort_by')->trim()->toString();
        $sortBy = in_array($sortBy, $allowedSorts, true) ? $sortBy : 'created_at';

        $sortDir = strtolower($request->string('sort_dir')->trim()->toString());
        $sortDir = in_array($sortDir, ['asc', 'desc'], true) ? $sortDir : 'desc';

        $query->orderBy($sortBy, $sortDir);

        return ProjectResource::collection($query->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = Project::create($request->validated());

        return (new ProjectResource($project))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project): ProjectResource
    {
        return new ProjectResource($project);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        $project->update($request->validated());

        return new ProjectResource($project);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project): Response
    {
        $project->delete();

        return response()->noContent();
    }
}
