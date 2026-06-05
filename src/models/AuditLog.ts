import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type AuditAction =
  | 'HEALTH_CHECK'
  | 'CONSULTA_MUNICIPIOS'
  | 'CONSULTA_MESAS'
  | 'CONSULTA_RESUMEN'
  | 'CONSULTA_SQL_POSTGRES'
  | 'CONSULTA_MONGO'
  | 'VOTO_REGISTRADO'
  | 'VOTO_RECHAZADO';

export interface IAuditLog {
  action: AuditAction;
  entity: string;
  entityId?: string;
  payload: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
}

export interface AuditLogDocument extends IAuditLog, Document {
  createdAt: Date;
}

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    action: { type: String, required: true, index: true },
    entity: { type: String, required: true },
    entityId: { type: String },
    payload: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String },
    userAgent: { type: String },
    success: { type: Boolean, required: true, default: true },
    errorMessage: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'audit_logs',
  },
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog: Model<AuditLogDocument> =
  mongoose.models.AuditLog ??
  mongoose.model<AuditLogDocument>('AuditLog', auditLogSchema);
