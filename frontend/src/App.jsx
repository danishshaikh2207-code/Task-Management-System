
import { useState, useEffect } from 'react';
import './App.css';
const API_BASE_URL = "https://task-management-system-production-cfc91769.up.railway.app";
function App() {

  const [tasks, setTasks] = useState([]);
const [activePage, setActivePage] = useState('Dashboard');
const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('darkMode') === 'true';
});

useEffect(() => {
  localStorage.setItem('darkMode', darkMode);
}, [darkMode]);
useEffect(() => {
  fetch(`${API_BASE_URL}/tasks`)
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      return response.json();
    })
    .then(data => {
  console.log("API DATA:", data);

  const formattedTasks = data.map(task => ({
    ...task,
    dueDate: task.due_date
  }));

  console.log("FORMATTED TASKS:", formattedTasks);

  setTasks(formattedTasks);
})
    .catch(error => {
      console.error('Error fetching tasks:', error);
    });
}, []);

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
const [filterStatus, setFilterStatus] = useState('All');
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
 const [priority, setPriority] = useState(
  localStorage.getItem('defaultPriority') || 'Medium'
);

const [category, setCategory] = useState(
  localStorage.getItem('defaultCategory') || 'Study'
);
  const [defaultPriority, setDefaultPriority] = useState(() => {
  return localStorage.getItem('defaultPriority') || 'Medium';
});

const [defaultCategory, setDefaultCategory] = useState(() => {
  return localStorage.getItem('defaultCategory') || 'Study';
});
const [profileName, setProfileName] = useState(
  localStorage.getItem('profileName') || 'Demo User'
);

const [profileEmail, setProfileEmail] = useState(
  localStorage.getItem('profileEmail') || 'demo@taskflow.com'
);

const [isEditingProfile, setIsEditingProfile] = useState(false);
useEffect(() => {
  localStorage.setItem('defaultPriority', defaultPriority);
  localStorage.setItem('defaultCategory', defaultCategory);
}, [defaultPriority, defaultCategory]);
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  

async function addTask(e) {
  e.preventDefault();

  if (title.trim() === '') {
    alert('Please enter task title');
    return;
  }

 
if (editingTaskId !== null) {

  const updatedTask = {
    title: title,
    description: description,
    due_date: dueDate || null,
    priority: priority,
    category: category
  };

  try {
    const response = await fetch(
      `${API_BASE_URL}/update-task/${editingTaskId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedTask)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to update task');
    }

    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === editingTaskId
          ? {
              ...task,
              ...updatedTask,
              dueDate: updatedTask.due_date
            }
          : task
      )
    );

    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority(defaultPriority);
setCategory(defaultCategory);
    setEditingTaskId(null);
    setShowForm(false);

    alert('Task updated successfully!');

  } catch (error) {
    console.error('Update Task Error:', error);
    alert(error.message);
  }

  return;
}


  const newTask = {
    title: title,
    description: description,
    due_date: dueDate || null,
    priority: priority,
    status: 'Pending',
    category: category
  };

  try {
    const response = await fetch(`${API_BASE_URL}/add-task`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newTask)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to add task');
    }

    const savedTask = {
      ...newTask,
      id: data.task_id,
      dueDate: newTask.due_date
    };

    setTasks(prevTasks => [savedTask, ...prevTasks]);

    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('Medium');
    setCategory('Study');
    setEditingTaskId(null);
    setShowForm(false);

    alert('Task added successfully!');

  } catch (error) {
    console.error('Add Task Error:', error);
    alert(error.message);
  }
}


function startEditTask(task) {
  setTitle(task.title);
  setDescription(task.description || '');
  setDueDate(task.dueDate || '');
  setPriority(task.priority);
  setCategory(task.category || 'Study');
  setEditingTaskId(task.id);
  setShowForm(true);
}


  // Mark Task as Completed
  // Update Task Status

async function updateTaskStatus(id, newStatus) {
  try {
    const task = tasks.find(task => task.id === id);

    const response = await fetch(
      `${API_BASE_URL}/update-task/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...task,
          status: newStatus
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'Status update failed!');
      return;
    }

    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id
          ? { ...task, status: newStatus }
          : task
      )
    );

  } catch (error) {
    console.error('Status Update Error:', error);
    alert('Backend connection failed!');
  }
}


  // Delete Task
// Open Delete Confirmation Modal
function deleteTask(id) {
  setDeleteTaskId(id);
}

// Confirm Delete

async function confirmDeleteTask() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/delete-task/${deleteTaskId}`,
      {
        method: 'DELETE'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete task');
    }

    setTasks(prevTasks =>
      prevTasks.filter(task => task.id !== deleteTaskId)
    );

    setDeleteTaskId(null);

    alert('Task deleted successfully!');

  } catch (error) {
    console.error('Delete Task Error:', error);
    alert(error.message);
  }
}


// Cancel Delete
function cancelDeleteTask() {
  setDeleteTaskId(null);
}

  const totalTasks = tasks.length;

const pendingTasks = tasks.filter(
  task => task.status === 'Pending'
).length;

const inProgressTasks = tasks.filter(
  task => task.status === 'In Progress'
).length;

const completedTasks = tasks.filter(
  task => task.status === 'Completed'
).length;

  return (
    <div className={`app ${darkMode ? 'dark-mode' : 'light-mode'}`}>

      <aside className="sidebar">
        <h2>TaskFlow</h2>

        
<nav>
  <a
    href="#"
    className={activePage === 'Dashboard' ? 'active' : ''}
    onClick={(e) => {
      e.preventDefault();
      setActivePage('Dashboard');
    }}
  >
    Dashboard
  </a>

  <a
    href="#"
    className={activePage === 'My Tasks' ? 'active' : ''}
    onClick={(e) => {
      e.preventDefault();
      setActivePage('My Tasks');
    }}
  >
    My Tasks
  </a>

  <a
    href="#"
    className={activePage === 'Completed' ? 'active' : ''}
    onClick={(e) => {
      e.preventDefault();
      setActivePage('Completed');
    }}
  >
    Completed
  </a>

  <a
    href="#"
    className={activePage === 'Settings' ? 'active' : ''}
    onClick={(e) => {
      e.preventDefault();
      setActivePage('Settings');
    }}
  >
    Settings
  </a>
</nav>

      </aside>

      <main className="main-content">

        <header className="header">
          <div>
           <h1>{activePage}</h1>

<p>
  {activePage === 'Dashboard'
    ? "Welcome back! Here's your task overview."
    : activePage === 'My Tasks'
    ? "Manage all your tasks in one place."
    : activePage === 'Completed'
    ? "Here are all your completed tasks."
    : "Manage your application settings."}
</p>
          </div>

          <button
  className="add-btn"
  onClick={() => {
    if (!showForm) {
      setPriority(defaultPriority);
      setCategory(defaultCategory);
      setEditingTaskId(null);
      setTitle('');
      setDescription('');
      setDueDate('');
    }
    setShowForm(!showForm);
  }}
>
  + Add New Task
</button>
        </header>
{activePage === 'Settings' && (
  <section className="settings-section">

    
    <p>Manage your TaskFlow preferences.</p>

    <div className="settings-card">
  <h3>Profile Information</h3>

  {isEditingProfile ? (
    <>
      <label>Name</label>
      <input
        type="text"
        value={profileName}
        onChange={(e) => setProfileName(e.target.value)}
      />

      <label>Email</label>
      <input
        type="email"
        value={profileEmail}
        onChange={(e) => setProfileEmail(e.target.value)}
      />

      <button
        className="theme-btn"
        

onClick={() => {
  if (!profileName.trim()) {
    alert('Name cannot be empty!');
    return;
  }

  if (!profileEmail.trim()) {
    alert('Email cannot be empty!');
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(profileEmail.trim())) {
    alert('Please enter a valid email address!');
    return;
  }

  localStorage.setItem('profileName', profileName.trim());
  localStorage.setItem('profileEmail', profileEmail.trim());

  setIsEditingProfile(false);
  alert('Profile updated successfully!');
}}


      >
        Save Profile
      </button>
    </>
  ) : (
    <>
      <p>Name: {profileName}</p>
      <p>Email: {profileEmail}</p>

      <button
        className="theme-btn"
        onClick={() => setIsEditingProfile(true)}
      >
        Edit Profile
      </button>
    </>
  )}
</div>

   <div className="settings-card">
  <h3>Appearance</h3>
  <p>Choose your preferred theme.</p>

  <button
    className="theme-btn"
    onClick={() => setDarkMode(!darkMode)}
  >
    {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
  </button>
</div>

    <div className="settings-card">
  <h3>Task Preferences</h3>

  <label>Default Priority</label>
  <select
    value={defaultPriority}
    onChange={(e) => setDefaultPriority(e.target.value)}
  >
    <option value="High">High</option>
    <option value="Medium">Medium</option>
    <option value="Low">Low</option>
  </select>

  <label>Default Category</label>
  <select
    value={defaultCategory}
    onChange={(e) => setDefaultCategory(e.target.value)}
  >
    <option value="Study">Study</option>
    <option value="Work">Work</option>
    <option value="Personal">Personal</option>
    <option value="Project">Project</option>
    <option value="Other">Other</option>
  </select>
</div>

    <div className="settings-card">
      <h3>About TaskFlow</h3>
      <p>Version: 1.0.0</p>
      <p>Built with React, Flask and MySQL.</p>
    </div>

  </section>
)}
        {showForm && (
          <form className="task-form" onSubmit={addTask}>

            <h2>Add New Task</h2>

            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Due Date</label>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

           
<label>Priority</label>

<select
  value={priority}
  onChange={(e) => setPriority(e.target.value)}
>
  <option value="High">High</option>
  <option value="Medium">Medium</option>
  <option value="Low">Low</option>
</select>

<label>Category</label>

<select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
>
  <option value="Study">Study</option>
  <option value="Work">Work</option>
  <option value="Personal">Personal</option>
  <option value="Project">Project</option>
  <option value="Other">Other</option>
</select>


            <button type="submit" className="add-btn">
              Save Task
            </button>

          </form>
        )}

        <section className="stats">

  <div className="stat-card total-card">
    <h3>Total Tasks</h3>
    <h2>{totalTasks}</h2>
  </div>

  <div className="stat-card pending-card">
    <h3>Pending Tasks</h3>
    <h2>{pendingTasks}</h2>
  </div>

  <div className="stat-card progress-card">
    <h3>In Progress</h3>
    <h2>{inProgressTasks}</h2>
  </div>

  <div className="stat-card completed-card">
    <h3>Completed Tasks</h3>
    <h2>{completedTasks}</h2>
  </div>

</section>

        <section className="tasks-section">

          <h2>Recent Tasks</h2>
          <div className="task-filters">

  <input
    type="text"
    placeholder="Search tasks..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
  value={filterStatus}
  onChange={(e) => setFilterStatus(e.target.value)}
>
  <option value="All">All Tasks</option>
  <option value="Pending">Pending</option>
  <option value="In Progress">In Progress</option>
  <option value="Completed">Completed</option>
</select>

</div>

          
{(activePage === 'Completed'
  ? tasks.filter(task => task.status === 'Completed')
  : tasks)
 .filter((task) =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase())
  )
  .filter((task) =>
    filterStatus === 'All' || task.status === filterStatus
  )
  .map((task) => (

  <div className="task-item" key={task.id}>

    <div className="task-details">
      <h3>{task.title}</h3>
      <p className="task-category">
  Category: {task.category || 'Study'}
</p>
      {task.description && (
  <p className="task-description">
    {task.description}
  </p>
)}

{task.dueDate && (
  <p className="task-date">
    Due Date: {task.dueDate}
  </p>
)}
      <p>
  Priority:
  <span className={`priority-badge ${task.priority.toLowerCase()}`}>
    {task.priority}
  </span>
</p>
    </div>

    <div className="task-actions">

      <button
        onClick={() => startEditTask(task)}
        className="edit-btn"
      >
        Edit
      </button>

      <select
  className="status-select"
  value={task.status || 'Pending'}
  onChange={(e) => updateTaskStatus(task.id, e.target.value)}
>
  <option value="Pending">Pending</option>
  <option value="In Progress">In Progress</option>
  <option value="Completed">Completed</option>
</select>

      <button
        onClick={() => deleteTask(task.id)}
        className="delete-btn"
      >
        Delete
      </button>

    </div>

    <span className={`status-badge ${
  task.status === 'Completed'
    ? 'completed'
    : task.status === 'In Progress'
    ? 'in-progress'
    : 'pending'
}`}>
  {task.status || 'Pending'}
</span>

  </div>

))}



        </section>
{/* Custom Delete Confirmation Modal */}

{deleteTaskId !== null && (
  <div className="modal-overlay">

    <div className="delete-modal">

      <div className="modal-icon">
        <span>!</span>
      </div>

      <h2>Delete Task?</h2>

      <p>
        Are you sure you want to delete this task?
        This action cannot be undone.
      </p>

      <div className="modal-task-name">
        {tasks.find(task => task.id === deleteTaskId)?.title}
      </div>

      <div className="modal-actions">

        <button
          className="cancel-btn"
          onClick={cancelDeleteTask}
        >
          Cancel
        </button>

        <button
          className="confirm-delete-btn"
          onClick={confirmDeleteTask}
        >
          Delete Task
        </button>

      </div>

    </div>

  </div>
)}
      </main>

    </div>
  );
}

export default App;





