<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { ProjectsStore } from "../hooks/Projects.svelte";
  import { TasksStore } from "./hooks/Tasks.svelte";
  import TaskHeader from "./components/TaskHeader.svelte";
  import TaskContent from "./components/TaskContent.svelte";
  import CreateTaskModal from "./components/CreateTaskModal.svelte";
  import UpdateTaskModal from "./components/UpdateTaskModal.svelte";
  import DeleteTaskModal from "./components/DeleteTaskModal.svelte";

  const projectStore = new ProjectsStore();
  const taskStore = new TasksStore();

  let projectId = $derived(page.params.id ?? "");

  onMount(async () => {
    if (!projectId) return;

    await Promise.all([
      projectStore.getProjectById(projectId),
      taskStore.getAllTask(projectId),
    ]);
  });
</script>

<section class="w-full min-h-full px-4 sm:px-6 lg:px-8 py-6 bg-primary-background">
  <TaskHeader {projectStore} {taskStore} />
  <TaskContent store={taskStore} {projectId} />
  <CreateTaskModal store={taskStore} {projectId} />
  <UpdateTaskModal store={taskStore} {projectId} />
  <DeleteTaskModal store={taskStore} {projectId} />
</section>
