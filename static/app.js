// Global state
let currentUser = null
let authToken = null
let currentSection = "welcome"

// API Base URL
const API_BASE = "/api"

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  // Check for existing session
  const token = localStorage.getItem("authToken")
  const user = localStorage.getItem("currentUser")

  if (token && user) {
    authToken = token
    currentUser = JSON.parse(user)
    updateAuthUI()
  }

  // Load initial content
  showWelcome()

  // Setup form handlers
  setupFormHandlers()
})

// Authentication functions
function setupFormHandlers() {
  document.getElementById("loginForm").addEventListener("submit", handleLogin)
  document.getElementById("registerForm").addEventListener("submit", handleRegister)
}

async function handleLogin(e) {
  e.preventDefault()

  const email = document.getElementById("loginEmail").value
  const password = document.getElementById("loginPassword").value

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        correo: email,
        contrasena: password,
      }),
    })

    const data = await response.json()

    if (response.ok) {
      authToken = data.access_token
      currentUser = data.user

      localStorage.setItem("authToken", authToken)
      localStorage.setItem("currentUser", JSON.stringify(currentUser))

      updateAuthUI()
      showWelcome()
      showNotification("¡Bienvenido!", "success")
    } else {
      const errorMessage = (data.detail && typeof data.detail === 'object' && data.detail.detail) ? data.detail.detail : (data.detail || "Error al iniciar sesión");
      showNotification(errorMessage, "error")
    }
  } catch (error) {
    showNotification("Error de conexión", "error")
  }
}

async function handleRegister(e) {
  e.preventDefault()

  const name = document.getElementById("registerName").value
  const age = Number.parseInt(document.getElementById("registerAge").value)
  const email = document.getElementById("registerEmail").value
  const password = document.getElementById("registerPassword").value

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nombre: name,
        edad: age,
        correo: email,
        contrasena: password,
      }),
    })

    const data = await response.json()

    if (response.ok) {
      showNotification("Cuenta creada exitosamente. Ahora puedes iniciar sesión.", "success")
      showLogin()
    } else {
      showNotification(data.detail || "Error al crear cuenta", "error")
    }
  } catch (error) {
    showNotification("Error de conexión", "error")
  }
}

function logout() {
  authToken = null
  currentUser = null

  localStorage.removeItem("authToken")
  localStorage.removeItem("currentUser")

  updateAuthUI()
  showWelcome()
  showNotification("Sesión cerrada", "info")
}

function updateAuthUI() {
  const authButtons = document.getElementById("authButtons")
  const userMenu = document.getElementById("userMenu")
  const mainNav = document.getElementById("mainNav")
  const adminLink = document.getElementById("adminLink")

  if (currentUser) {
    authButtons.style.display = "none"
    userMenu.style.display = "flex"
    mainNav.style.display = "flex"
    document.getElementById("userName").textContent = currentUser.nombre

    if (currentUser.rol === "user") {
      adminLink.style.display = "none"
    } else if (currentUser.rol === "admin") {
      adminLink.style.display = "block"
    }
  } else {
    authButtons.style.display = "flex"
    userMenu.style.display = "none"
    mainNav.style.display = "none"
    adminLink.style.display = "none"
  }
}

// Navigation functions
function showSection(sectionId) {
  // Hide all sections
  const sections = document.querySelectorAll(".welcome-section, .auth-section-content, .content-section")
  sections.forEach((section) => (section.style.display = "none"))

  // Show target section
  document.getElementById(sectionId).style.display = "block"
  currentSection = sectionId.replace("Section", "")
}

function showWelcome() {
  showSection("welcomeSection")
}

function showLogin() {
  showSection("loginSection")
}

function showRegister() {
  showSection("registerSection")
}

function showAdminPanel() {
  if (!currentUser || currentUser.rol !== "admin") {
    showNotification("Acceso denegado", "error")
    return
  }
  showSection("adminSection")
  showAdminTab("users")
}

// Utility functions
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification notification-${type}`
  notification.textContent = message

  // Style the notification
  Object.assign(notification.style, {
    position: "fixed",
    top: "100px",
    right: "20px",
    padding: "1rem 1.5rem",
    borderRadius: "var(--radius)",
    color: "white",
    fontWeight: "500",
    zIndex: "1003",
    transform: "translateX(100%)",
    transition: "transform 0.3s ease",
  })

  // Set background color based on type
  const colors = {
    success: "#22c55e",
    error: "#ef4444",
    info: "#3b82f6",
    warning: "#f59e0b",
  }
  notification.style.backgroundColor = colors[type] || colors.info

  document.body.appendChild(notification)

  // Animate in
  setTimeout(() => {
    notification.style.transform = "translateX(0)"
  }, 100)

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = "translateX(100%)"
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, 3000)
}

function closeModal() {
  document.getElementById("modal").style.display = "none"
}

// Admin functions
function showAdminTab(tab) {
  // Update active tab
  document.querySelectorAll(".tab-btn").forEach((btn) => btn.classList.remove("active"))
  event.target.classList.add("active")

  const content = document.getElementById("adminContent")

  switch (tab) {
    case "users":
      loadAdminUsers()
      break
  }
}

async function loadAdminUsers() {
  const content = document.getElementById("adminContent")
  content.innerHTML = '<div class="loading">Cargando...</div>'

  try {
    const response = await fetch(`${API_BASE}/auth/users`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
    const users = await response.json()

    content.innerHTML = `
            <div class="admin-section">
                <div class="section-header">
                    <h3>Gestión de Usuarios</h3>
                </div>
                <div class="admin-table">
                    ${users
                      .map(
                        (user) => `
                        <div class="admin-row">
                            <div class="admin-cell">
                                <strong>${user.nombre}</strong>
                                <div>${user.correo} - ${user.rol} - Edad: ${user.edad}</div>
                            </div>
                            <div class="admin-actions">
                                <button class="btn btn-outline" onclick="toggleUserRole(${user.id_usuario}, '${user.rol}')">
                                    ${user.rol === "admin" ? "Hacer Usuario" : "Hacer Admin"}
                                </button>
                                
                                ${user.id_usuario !== currentUser.id_usuario ? `
                                    <button class="btn btn-destructive" onclick="deleteUser(${user.id_usuario})">
                                        Eliminar
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            </div>
        `
  } catch (error) {
    content.innerHTML = "<p>Error al cargar usuarios</p>"
  }
}

// Cambiar rol de usuario
async function toggleUserRole(userId, currentRole) {
    // Determinar el nuevo rol contrario al actual
    const newRole = currentRole === 'admin' ? 'user' : 'admin';

    // Confirmar 
    if (!confirm(`¿Estás seguro de que deseas cambiar el rol de este usuario a "${newRole}"?`)) {
        return;
    }

    try {
        // Llamar a la API
        const response = await fetch(`${API_BASE}/auth/users/${userId}/role?new_role=${newRole}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            showNotification(`Rol actualizado exitosamente a ${newRole}`, 'success');
            // Recargar la tabla para ver los cambios
            loadAdminUsers();
        } else {
            const data = await response.json();
            showNotification(data.detail || 'Error al actualizar el rol', 'error');
        }
    } catch (error) {
        console.error("Error:", error);
        showNotification('Error de conexión al servidor', 'error');
    }
}

window.toggleUserRole = toggleUserRole;

// Eliminar usuario
async function deleteUser(userId) {
    // Confirmar eliminacion
    if (!confirm("¿Estás realmente seguro de que deseas eliminar a este usuario? Esta acción no se puede deshacer.")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/auth/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            showNotification('Usuario eliminado exitosamente', 'success');
            // Recargar la tabla para que desaparezca el usuario
            loadAdminUsers();
        } else {
            const data = await response.json();
            showNotification(data.detail || 'Error al eliminar el usuario', 'error');
        }
    } catch (error) {
        console.error("Error:", error);
        showNotification('Error de conexión al servidor', 'error');
    }
}

window.deleteUser = deleteUser;

async function showProfile() {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    // Mostrar estado de carga
    modalBody.innerHTML = '<div class="loading">Cargando perfil...</div>';
    modal.style.display = 'flex';

    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        
        if (response.ok) {
            const user = await response.json();
            // Formatear fecha
            const fecha = new Date(user.fecha_registro).toLocaleDateString('es-ES', {
                year: 'numeric', month: 'long', day: 'numeric'
            });

            // Inyectar HTML del perfil
            modalBody.innerHTML = `
                <div style="text-align: center;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">👤</div>
                    <h2 style="color: var(--cinema-gold); margin-bottom: 0.5rem;">${user.nombre}</h2>
                    <p style="color: var(--muted-foreground); margin-bottom: 2rem;">${user.rol.toUpperCase()}</p>
                    
                    <div style="background: var(--secondary); padding: 1.5rem; border-radius: var(--radius); text-align: left;">
                        <div style="margin-bottom: 1rem;">
                            <strong style="display: block; font-size: 0.875rem; color: var(--muted-foreground);">Correo Electrónico</strong>
                            <div style="font-size: 1.1rem;">${user.correo}</div>
                        </div>
                        <div style="margin-bottom: 1rem;">
                            <strong style="display: block; font-size: 0.875rem; color: var(--muted-foreground);">Edad</strong>
                            <div>${user.edad} años</div>
                        </div>
                        <div>
                            <strong style="display: block; font-size: 0.875rem; color: var(--muted-foreground);">Miembro desde</strong>
                            <div>${fecha}</div>
                        </div>
                    </div>
                    
                    <div style="margin-top: 2rem;">
                        <button class="btn btn-primary btn-full" onclick="closeModal()">Cerrar</button>
                    </div>
                </div>
            `;
        } else {
            modalBody.innerHTML = '<p class="text-center">Error al cargar el perfil</p>';
        }
    } catch (error) {
        modalBody.innerHTML = '<p class="text-center">Error de conexión</p>';
    }
}