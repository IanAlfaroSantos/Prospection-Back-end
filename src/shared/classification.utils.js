export const classifyResponse = (text) => {
    const lowerText = text.toLowerCase();
    const patterns = {
        interesado: ['me interesa', 'me gustaría saber más', 'agendemos', 'reunión', 'llamada', 'información adicional', 'cuéntame más', 'demo'],
        solicita_informacion: ['enviame información', 'envíame info', 'precio', 'costo', 'cotización', 'propuesta'],
        no_interesado: ['no me interesa', 'no estamos interesados', 'eliminar de la lista', 'no gracias', 'por ahora no'],
        reagendar: ['más adelante', 'próximo mes', 'el otro año', 'la otra semana'],
        fuera_de_oficina: ['fuera de la oficina', 'vacaciones', 'regreso el', 'out of office'],
        invalido: ['dirección no encontrada', 'error de entrega', 'delivery failure', 'undeliverable']
    };
    for (const [classification, keywords] of Object.entries(patterns)) {
        if (keywords.some(keyword => lowerText.includes(keyword))) {
            return classification;
        }
    }
    return 'no_clasificado';
};
