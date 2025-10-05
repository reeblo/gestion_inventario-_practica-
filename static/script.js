// static/script.js

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar tooltips de Bootstrap
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl)
    });

    // Cálculo en tiempo real para el formulario de agregar producto
    const productForm = document.getElementById('productForm');
    if (productForm) {
        const cantidadInput = productForm.querySelector('input[name="cantidad"]');
        const precioInput = productForm.querySelector('input[name="precio"]');
        const valorTotal = document.getElementById('valorTotal');
        const resumenCantidad = document.getElementById('resumenCantidad');
        const resumenPrecio = document.getElementById('resumenPrecio');

        function actualizarResumen() {
            const cantidad = parseInt(cantidadInput.value) || 0;
            const precio = parseFloat(precioInput.value) || 0;
            const total = cantidad * precio;

            valorTotal.textContent = `$${total.toFixed(2)}`;
            resumenCantidad.textContent = `${cantidad} unidad${cantidad !== 1 ? 'es' : ''}`;
            resumenPrecio.textContent = `$${precio.toFixed(2)}`;
        }

        cantidadInput.addEventListener('input', actualizarResumen);
        precioInput.addEventListener('input', actualizarResumen);
        
        // Inicializar resumen
        actualizarResumen();
    }

    // Cálculo en tiempo real para el formulario de editar producto
    const editarForm = document.getElementById('editarForm');
    if (editarForm) {
        const cantidadInput = editarForm.querySelector('input[name="cantidad"]');
        const precioInput = editarForm.querySelector('input[name="precio"]');

        function actualizarResumenEditar() {
            const cantidad = parseInt(cantidadInput.value) || 0;
            const precio = parseFloat(precioInput.value) || 0;
            const total = cantidad * precio;

            // Actualizar el badge de estado
            const estadoBadge = document.querySelector('.badge');
            if (estadoBadge) {
                if (cantidad > 10) {
                    estadoBadge.className = 'badge bg-success';
                    estadoBadge.textContent = 'Disponible';
                } else if (cantidad > 5) {
                    estadoBadge.className = 'badge bg-warning';
                    estadoBadge.textContent = 'Stock Bajo';
                } else {
                    estadoBadge.className = 'badge bg-danger';
                    estadoBadge.textContent = 'Agotándose';
                }
            }

            // Actualizar valor total
            const valorTotalElement = document.querySelector('.text-success h5');
            if (valorTotalElement) {
                valorTotalElement.textContent = `$${total.toFixed(2)}`;
            }
        }

        cantidadInput.addEventListener('input', actualizarResumenEditar);
        precioInput.addEventListener('input', actualizarResumenEditar);
    }

    // Indicador de fortaleza de contraseña
    const passwordInput = document.getElementById('password');
    const passwordStrength = document.getElementById('passwordStrength');
    const passwordFeedback = document.getElementById('passwordFeedback');

    if (passwordInput && passwordStrength && passwordFeedback) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            let strength = 0;
            let feedback = '';

            // Verificar longitud
            if (password.length >= 6) strength += 25;
            if (password.length >= 8) strength += 25;
            
            // Verificar caracteres especiales
            if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 25;
            
            // Verificar números y letras
            if (/[0-9]/.test(password) && /[a-zA-Z]/.test(password)) strength += 25;

            // Actualizar barra y texto
            passwordStrength.style.width = strength + '%';
            
            if (strength < 25) {
                passwordStrength.className = 'progress-bar bg-danger';
                feedback = 'Contraseña muy débil';
            } else if (strength < 50) {
                passwordStrength.className = 'progress-bar bg-warning';
                feedback = 'Contraseña débil';
            } else if (strength < 75) {
                passwordStrength.className = 'progress-bar bg-info';
                feedback = 'Contraseña buena';
            } else {
                passwordStrength.className = 'progress-bar bg-success';
                feedback = 'Contraseña fuerte';
            }

            passwordFeedback.textContent = feedback;
        });
    }

    // Validación de formulario de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            const username = this.querySelector('input[name="username"]').value;
            const password = this.querySelector('input[name="password"]').value;

            if (username.length < 3) {
                e.preventDefault();
                showCustomAlert('El nombre de usuario debe tener al menos 3 caracteres.', 'warning');
                return;
            }

            if (password.length < 6) {
                e.preventDefault();
                showCustomAlert('La contraseña debe tener al menos 6 caracteres.', 'warning');
                return;
            }
        });
    }

    // Confirmación mejorada para eliminar productos
    const deleteButtons = document.querySelectorAll('a[href*="eliminar"]');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const productName = this.closest('tr').querySelector('td:nth-child(2)').textContent;
            if (!confirm(`¿Estás seguro de eliminar "${productName.trim()}"? Esta acción no se puede deshacer.`)) {
                e.preventDefault();
            }
        });
    });

    // Auto-dismiss alerts después de 5 segundos
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(function(alert) {
        setTimeout(function() {
            if (alert.parentNode) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 5000);
    });

    // Efecto de carga suave para las tarjetas
    const cards = document.querySelectorAll('.card');
    cards.forEach(function(card, index) {
        card.style.animationDelay = (index * 0.1) + 's';
    });

    // Función para mostrar alertas personalizadas
    function showCustomAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            <i class="fas fa-${getIconForType(type)} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.querySelector('.container.mt-4').insertBefore(alertDiv, document.querySelector('.container.mt-4').firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    function getIconForType(type) {
        const icons = {
            'success': 'check-circle',
            'danger': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Mejorar la experiencia de usuario en formularios
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Procesando...';
                submitBtn.disabled = true;
            }
        });
    });
});