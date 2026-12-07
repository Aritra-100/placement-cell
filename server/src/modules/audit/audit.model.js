import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    seq: { type: Number, required: true, unique: true }, 
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
    actorRole: { type: String, maxlength: 20 },
    action: { type: String, required: true, maxlength: 60 },      
    entityType: { type: String, required: true, maxlength: 40 }, 
    entityId: { type: String, maxlength: 40 },
    summary: { type: String, required: true, maxlength: 300 },
    meta: { type: mongoose.Schema.Types.Mixed },                  
    ip: { type: String, maxlength: 64 },
    createdAt: { type: Date, required: true },
    prevHash: { type: String, required: true },
    hash: { type: String, required: true },
  },
  { versionKey: false }
);

auditSchema.index({ actorId: 1, seq: -1 });
auditSchema.index({ entityType: 1, entityId: 1, seq: -1 });
auditSchema.index({ action: 1, seq: -1 });

// log is append-only
const blocked = () => { throw new Error('Audit logs cannot be modified or deleted'); };
for (const op of ['updateOne', 'updateMany', 'findOneAndUpdate', 'findOneAndReplace', 'replaceOne', 'deleteMany', 'findOneAndDelete']) {
  auditSchema.pre(op, blocked);
}
auditSchema.pre('deleteOne', { document: true, query: true }, blocked);
auditSchema.pre('save', function () {
  if (!this.isNew) blocked();
});

auditSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export const AuditLog = mongoose.model('AuditLog', auditSchema);