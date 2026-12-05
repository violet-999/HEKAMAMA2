import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { requestId } = await req.json()
    if (!requestId) throw new Error('Missing requestId')

    // 1. Fetch order
    const { data: order, error: fetchError } = await supabaseClient
      .from('service_requests')
      .select('*')
      .eq('id', requestId)
      .single()

    if (fetchError || !order) throw new Error('Order not found')
    if (order.notification_status === 'sent') {
      return new Response(JSON.stringify({ message: 'Already notified' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const today = new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    const requestCode = `HKM-${order.id.slice(0, 5).toUpperCase()}`

    // ==========================================
    // 2. SEND WHATSAPP MESSAGE
    // ==========================================
    const META_TOKEN = Deno.env.get('WHATSAPP_TOKEN')
    const PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID')
    const ADMIN_NUMBER = Deno.env.get('ADMIN_WHATSAPP_NUMBER')

    if (META_TOKEN && PHONE_ID && ADMIN_NUMBER) {
      const payload = {
        messaging_product: "whatsapp",
        to: ADMIN_NUMBER,
        type: "template",
        template: {
          name: "heka_new_request", // Must match your approved Meta template
          language: { code: "en" },
          components: [{
            type: "body",
            parameters: [
              { type: "text", text: requestCode },
              { type: "text", text: order.patient_name },
              { type: "text", text: order.service_type },
              { type: "text", text: today },
              { type: "text", text: order.status }
            ]
          }]
        }
      }

      const waRes = await fetch(`https://graph.facebook.com/v18.0/${PHONE_ID}/messages`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${META_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      if (!waRes.ok) console.error("WhatsApp Error:", await waRes.text())
    }

    // ==========================================
    // 3. SEND EMAIL VIA RESEND
    // ==========================================
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    if (RESEND_API_KEY) {
      const emailHtml = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
          <div style="background: #d946a0; color: white; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">HEKAMAMA — NEW PATIENT REQUEST</h2>
          </div>
          <div style="padding: 20px;">
            <p><strong>Request ID:</strong> ${requestCode}</p>
            <p><strong>Patient Name:</strong> ${order.patient_name}</p>
            <p><strong>Phone Number:</strong> ${order.patient_phone || 'Not provided'}</p>
            <p><strong>Location:</strong> ${order.patient_location || 'Not provided'}</p>
            <p><strong>Requested Service:</strong> ${order.service_type}</p>
            <p><strong>Severity:</strong> <span style="color: ${order.severity === 'High' || order.severity === 'Emergency' ? 'red' : 'black'}; font-weight: bold;">${order.severity}</span></p>
            <p><strong>Date:</strong> ${today}</p>
            <p><strong>Status:</strong> ${order.status}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
            <p style="font-size: 12px; color: #6b7280;">Please log in to the HekaMama Admin Dashboard to manage this request.</p>
          </div>
        </div>
      `

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'HekaMama Alerts <onboarding@resend.dev>', 
          to: ['hekamamainnitiatives@gmail.com'], // Change this if you need to test with your Resend signup email
          subject: `HEKAMAMA: New Request from ${order.patient_name}`,
          html: emailHtml
        })
      })

      if (!resendRes.ok) console.error("Resend Error:", await resendRes.text())
    }

    // 4. Update status so we don't send duplicates
    await supabaseClient.from('service_requests').update({ notification_status: 'sent' }).eq('id', requestId)

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

  } catch (error: any) {
    console.error("Function Error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})