"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ProductSummary = {
  id: string;
  name: string;
  quantityNeeded: number;
  quantityReserved: number;
};

type Props = {
  slug: string;
  messageOnly: boolean;
  product?: ProductSummary;
};

type RpcResponse = {
  ok?: boolean;
  message?: string;
  code?: string;
  remaining?: number;
};

export function ReservationForm({ slug, messageOnly, product }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const available = product ? Math.max(product.quantityNeeded - product.quantityReserved, 0) : 0;

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [surprise, setSurprise] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<RpcResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Ingresá tu nombre.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError("Ingresá un email o teléfono para que la familia pueda identificar tu regalo o mensaje.");
      return;
    }
    if (messageOnly && !message.trim()) {
      setError("Escribí unas palabras para el bebé antes de guardar el mensaje.");
      return;
    }
    if (!messageOnly && (!product || available < 1)) {
      setError("Este regalo ya no tiene unidades disponibles.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: rpcError } = messageOnly
        ? await supabase.rpc("create_public_message", {
            p_slug: slug,
            p_author_name: [name.trim(), lastName.trim()].filter(Boolean).join(" "),
            p_author_email: email.trim() || null,
            p_author_phone: phone.trim() || null,
            p_relationship: relationship.trim() || null,
            p_message: message.trim(),
          })
        : await supabase.rpc("create_public_reservation", {
            p_slug: slug,
            p_product_id: product!.id,
            p_guest_name: name.trim(),
            p_guest_last_name: lastName.trim() || null,
            p_guest_email: email.trim() || null,
            p_guest_phone: phone.trim() || null,
            p_quantity: quantity,
            p_surprise: surprise,
            p_relationship: relationship.trim() || null,
            p_message: message.trim() || null,
          });

      if (rpcError) {
        console.error(rpcError);
        setError("No pudimos guardar la información. Intentá nuevamente en unos segundos.");
        return;
      }

      const result = (data ?? {}) as RpcResponse;
      if (!result.ok) {
        setError(result.message ?? "No pudimos completar la solicitud.");
        return;
      }

      setSuccess(result);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="reservation-success" role="status">
        <div className="success-mark">♡</div>
        <h2>{messageOnly ? "Tus palabras quedaron guardadas" : "Tu regalo quedó reservado"}</h2>
        <p>
          {messageOnly
            ? "Gracias por dejar un recuerdo para el futuro. El mensaje quedó guardado de forma privada en la cápsula del bebé."
            : "Gracias por ser parte de esta espera. La reserva ya quedó registrada y nadie más podrá reservar esas mismas unidades."}
        </p>
        {!messageOnly && message.trim() && (
          <p className="success-soft">Tu mensaje también quedó guardado en privado para el bebé. 💌</p>
        )}
        <Link className="button primary full" href={`/f/${slug}`}>Volver a la lista ♡</Link>
      </div>
    );
  }

  return (
    <form className="reservation-form" onSubmit={handleSubmit}>
      <div className="gift-form">
        <div className="two-columns">
          <label>
            Nombre *
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Escribí tu nombre" autoComplete="given-name" />
          </label>
          <label>
            Apellido
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={120} placeholder="Tu apellido" autoComplete="family-name" />
          </label>
        </div>

        <div className="two-columns">
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" maxLength={254} placeholder="nombre@email.com" autoComplete="email" />
          </label>
          <label>
            Teléfono
            <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" maxLength={60} placeholder="Tu teléfono" autoComplete="tel" />
          </label>
        </div>
        <small className="field-help">Necesitamos al menos un email o teléfono. Estos datos nunca se muestran públicamente.</small>

        <label>
          ¿Qué sos del bebé? <span className="optional-label">(opcional)</span>
          <input value={relationship} onChange={(e) => setRelationship(e.target.value)} maxLength={120} placeholder="Tía, abuelo, amiga de la familia..." />
        </label>

        {!messageOnly && product && (
          <>
            <label>
              Cantidad que quiero regalar
              <input
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                type="number"
                min={1}
                max={Math.max(1, available)}
              />
              <small className="field-help">Disponibles ahora: {available}</small>
            </label>
            <label className="check">
              <input checked={surprise} onChange={(e) => setSurprise(e.target.checked)} type="checkbox" />
              <span>Quiero que sea una sorpresa para los papás</span>
            </label>
          </>
        )}
      </div>

      <section className="future-message">
        <span>♡</span>
        <h2>Un mensaje para cuando puedas leerlo</h2>
        <p>
          {messageOnly
            ? "Puede ser un deseo, un recuerdo de este momento o algo que quieras que descubra algún día."
            : "Además del regalo, podés dejar un deseo, un recuerdo o unas palabras para que el bebé las descubra cuando pueda leerlas."}
        </p>
        <div className="privacy-note">⭐ Este mensaje queda guardado en privado. Nunca será visible en la página pública.</div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={2000}
          placeholder={messageOnly ? "Escribí tu mensaje para el bebé..." : "Escribí tu mensaje aquí... (opcional)"}
        />
        <small className="character-count">{message.length}/2000</small>
      </section>

      {error && <div className="form-error" role="alert">{error}</div>}

      <button className="button primary full" type="submit" disabled={loading || (!messageOnly && available < 1)}>
        {loading ? "Guardando..." : messageOnly ? "Guardar mi mensaje ♡" : "Confirmar mi regalo ♡"}
      </button>

      <div className="private-data-note">🔒 La información de contacto, las reservas y los mensajes se almacenan de forma privada.</div>
    </form>
  );
}
