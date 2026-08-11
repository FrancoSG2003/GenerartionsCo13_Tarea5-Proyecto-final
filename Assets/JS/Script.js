document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.querySelector('#formularioContacto');
    const botonesPreguntas = document.querySelectorAll('.boton-pregunta');

    if (formulario) {
        iniciarFormulario(formulario);
    }

    if (botonesPreguntas.length > 0) {
        iniciarPreguntasFrecuentes(botonesPreguntas);
    }
});


/* Formulario */

function iniciarFormulario(formulario) {
    const nombre = formulario.querySelector('#nombre');
    const telefono = formulario.querySelector('#telefono');
    const correo = formulario.querySelector('#correo');
    const mensaje = formulario.querySelector('#mensaje');
    const botonEnviar = formulario.querySelector('#botonEnviar');

    const validaciones = {
        nombre: () => validarNombre(nombre),
        telefono: () => validarTelefono(telefono),
        correo: () => validarCorreo(correo),
        mensaje: () => validarMensaje(mensaje)
    };

    Object.entries(validaciones).forEach(([campo, validar]) => {
        const input = formulario.querySelector(`#${campo}`);

        input.addEventListener('blur', validar);

        input.addEventListener('input', () => {
            if (input.classList.contains('campo-invalido')) {
                validar();
            }
        });
    });

    formulario.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formularioValido = validarFormulario(validaciones);

        if (!formularioValido) {
            Swal.fire({
                icon: 'warning',
                title: 'Revisa el formulario',
                text: 'Corrige los campos señalados antes de enviar el mensaje.',
                confirmButtonColor: '#2563EB'
            });

            return;
        }

        const confirmacion = await Swal.fire({
            title: '¿Confirmas el envío?',
            text: 'Tu mensaje será enviado al equipo de VidaFit.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, enviar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#2563EB',
            cancelButtonColor: '#64748B',
            reverseButtons: true
        });

        if (!confirmacion.isConfirmed) return;

        cambiarEstadoBoton(botonEnviar, true);

        try {
            const respuesta = await fetch(formulario.action, {
                method: 'POST',
                body: new FormData(formulario),
                headers: {
                    Accept: 'application/json'
                }
            });

            if (!respuesta.ok) {
                throw new Error('No fue posible enviar el formulario');
            }

            await Swal.fire({
                icon: 'success',
                title: '¡Mensaje enviado!',
                text: 'Gracias por contactarnos. Te responderemos muy pronto.',
                confirmButtonColor: '#2563EB'
            });

            formulario.reset();
            limpiarValidaciones(formulario);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error al enviar',
                text: 'Ocurrió un problema al enviar tu mensaje. Inténtalo nuevamente.',
                confirmButtonColor: '#2563EB'
            });
        } finally {
            cambiarEstadoBoton(botonEnviar, false);
        }
    });
}


function validarNombre(campo) {
    const nombre = campo.value.trim();
    const formatoNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/;

    if (nombre === '') {
        mostrarError(campo, 'Ingresa tu nombre.');
        return false;
    }

    if (nombre.length < 3) {
        mostrarError(campo, 'El nombre debe tener al menos 3 caracteres.');
        return false;
    }

    if (!formatoNombre.test(nombre)) {
        mostrarError(campo, 'El nombre solo debe contener letras.');
        return false;
    }

    limpiarError(campo);
    return true;
}


function validarTelefono(campo) {
    const telefono = campo.value.trim();

    if (telefono === '') {
        limpiarError(campo);
        return true;
    }

    const numeros = telefono.replace(/\D/g, '');

    if (numeros.length < 7 || numeros.length > 15) {
        mostrarError(campo, 'Ingresa un número de teléfono válido.');
        return false;
    }

    limpiarError(campo);
    return true;
}


function validarCorreo(campo) {
    const correo = campo.value.trim();
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (correo === '') {
        mostrarError(campo, 'Ingresa tu correo electrónico.');
        return false;
    }

    if (!formatoCorreo.test(correo)) {
        mostrarError(campo, 'Ingresa un correo electrónico válido.');
        return false;
    }

    limpiarError(campo);
    return true;
}


function validarMensaje(campo) {
    const mensaje = campo.value.trim();

    if (mensaje === '') {
        mostrarError(campo, 'Escribe un mensaje.');
        return false;
    }

    if (mensaje.length < 10) {
        mostrarError(
            campo,
            'El mensaje debe tener al menos 10 caracteres.'
        );
        return false;
    }

    limpiarError(campo);
    return true;
}


function validarFormulario(validaciones) {
    let formularioValido = true;

    Object.values(validaciones).forEach((validar) => {
        if (!validar()) {
            formularioValido = false;
        }
    });

    return formularioValido;
}


function mostrarError(campo, mensaje) {
    const mensajeError = document.querySelector(`#error-${campo.id}`);

    campo.classList.add('campo-invalido');
    campo.setAttribute('aria-invalid', 'true');
    mensajeError.textContent = mensaje;
}


function limpiarError(campo) {
    const mensajeError = document.querySelector(`#error-${campo.id}`);

    campo.classList.remove('campo-invalido');
    campo.removeAttribute('aria-invalid');
    mensajeError.textContent = '';
}


function limpiarValidaciones(formulario) {
    formulario.querySelectorAll('.campo-invalido').forEach((campo) => {
        limpiarError(campo);
    });
}


function cambiarEstadoBoton(boton, enviando) {
    boton.disabled = enviando;

    boton.innerHTML = enviando
        ? `
            <span
                class="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
            ></span>
            Enviando...
        `
        : 'Enviar mensaje';
}


/* Preguntas frecuentes */

function iniciarPreguntasFrecuentes(botones) {
    botones.forEach((boton) => {
        boton.addEventListener('click', () => {
            cambiarEstadoPregunta(boton, botones);
        });
    });
}


function obtenerRespuesta(boton) {
    const idRespuesta = boton.getAttribute('aria-controls');

    return document.getElementById(idRespuesta);
}


function cambiarIcono(boton, estaAbierta) {
    const icono = boton.querySelector('.icono-pregunta');

    if (!icono) return;

    icono.classList.toggle('bi-plus-lg', !estaAbierta);
    icono.classList.toggle('bi-dash-lg', estaAbierta);
}


function cerrarPregunta(boton) {
    const respuesta = obtenerRespuesta(boton);

    if (!respuesta) return;

    boton.setAttribute('aria-expanded', 'false');
    respuesta.hidden = true;

    cambiarIcono(boton, false);
}


function abrirPregunta(boton) {
    const respuesta = obtenerRespuesta(boton);

    if (!respuesta) return;

    boton.setAttribute('aria-expanded', 'true');
    respuesta.hidden = false;

    cambiarIcono(boton, true);
}


function cambiarEstadoPregunta(botonSeleccionado, botones) {
    const estaAbierta =
        botonSeleccionado.getAttribute('aria-expanded') === 'true';

    botones.forEach((boton) => {
        cerrarPregunta(boton);
    });

    if (!estaAbierta) {
        abrirPregunta(botonSeleccionado);
    }
}