const MINIMUM_DONATION_CLP = 1000;
const MERCADO_PAGO_API = 'https://api.mercadopago.com/checkout/preferences';
const CHECKOUT_ORIGIN = 'https://www.mercadopago.cl';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('Falta configurar MERCADOPAGO_ACCESS_TOKEN en el entorno del servidor.');
    return res.status(503).json({ error: 'El servicio de pagos no está configurado.' });
  }
  if (!accessToken.startsWith('APP_USR-')) {
    console.error('MERCADOPAGO_ACCESS_TOKEN no tiene el prefijo de una credencial de producción.');
    return res.status(503).json({ error: 'El servicio de pagos no está configurado para producción.' });
  }

  const { amount } = req.body ?? {};
  if (!Number.isSafeInteger(amount) || amount < MINIMUM_DONATION_CLP) {
    return res.status(400).json({
      error: `El aporte mínimo es de ${MINIMUM_DONATION_CLP} CLP y debe ser un monto entero.`,
    });
  }

  let response;
  try {
    response = await fetch(MERCADO_PAGO_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        items: [
          {
            title: 'Aporte voluntario Radio Paradise',
            quantity: 1,
            unit_price: amount,
            currency_id: 'CLP',
          },
        ],
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error('No se pudo conectar con Mercado Pago:', error.name);
    return res.status(502).json({ error: 'No se pudo conectar con Mercado Pago. Intenta nuevamente.' });
  }

  if (!response.ok) {
    console.error(`Mercado Pago rechazó la preferencia (HTTP ${response.status}).`);
    return res.status(502).json({ error: 'Mercado Pago no pudo crear el enlace de pago.' });
  }

  let preference;
  try {
    preference = await response.json();
  } catch (error) {
    console.error('Mercado Pago devolvió una respuesta inválida:', error.name);
    return res.status(502).json({ error: 'Mercado Pago devolvió una respuesta inválida.' });
  }

  let checkoutUrl;
  try {
    checkoutUrl = new URL(preference.init_point);
  } catch {
    console.error('Mercado Pago no devolvió un enlace de checkout válido.');
    return res.status(502).json({ error: 'Mercado Pago no devolvió un enlace de pago válido.' });
  }

  if (checkoutUrl.protocol !== 'https:' || checkoutUrl.origin !== CHECKOUT_ORIGIN) {
    console.error('Mercado Pago devolvió un enlace fuera del checkout de producción.');
    return res.status(502).json({ error: 'Mercado Pago no devolvió un enlace de pago de producción.' });
  }

  return res.status(201).json({ initPoint: checkoutUrl.toString() });
}
