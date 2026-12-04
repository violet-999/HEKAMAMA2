import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // 1. Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 2. Set up Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // 3. Get the request ID from the frontend
    const { requestId } = await req.json()
    if (!requestId) throw new Error('Missing requestId')

    // 4. Fetch the order (Deduplication check)
    const { data: order, error: fetchError } = await supabaseClient
      .from('service_requests')
      .select('*')
      .eq('id', requestId)
      .single()

    if (fetchError || !order) throw new Error('Order not found')
    if (order.notification_status === 'sent') {
      return new Response(JSON.stringify({ message: 'Already notified' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // 5. Prepare WhatsApp Message
    const META_TOKEN = Deno.env.get('WHATSAPP_TOKEN')
    const PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID')
    const ADMIN_NUMBER = Deno.env.get('ADMIN_WHATSAPP_NUMBER')

    const today = new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

    const payload = {
      messaging_product: "whatsapp",
      to: ADMIN_NUMBER,
      type: "template",
      template: {
        name: "heka_new_request", // This must match the template you create in Meta
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: `HKM-${order.id.slice(0, 5).toUpperCase()}` },
              { type: "text", text: order.patient_name },
              { type: "text", text: order.service_type },
              { type: "text", text: today },
              { type: "text", text: order.status }
            ]
          }
        ]
      }
    }

    // 6. Send to Meta Graph API
    const metaResponse = await fetch(`https://graph.facebook.com/v17.0/${PHONE_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    if (!metaResponse.ok) {
      const errorData = await metaResponse.text()
      console.error('Meta API Error:', errorData)
      throw new Error('WhatsApp API failed')
    }

    // 7. Update order status to 'sent' so we don't send duplicates
    await supabaseClient.from('service_requests').update({ notification_status: 'sent' }).eq('id', requestId)

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  } catch (error) {
    console.error(error)
    return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})