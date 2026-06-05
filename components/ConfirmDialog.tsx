'use client';

interface ConfirmDialogProps {
  show: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

export default function ConfirmDialog({
  show,
  title,
  message,
  confirmText = 'Evet, Sil',
  cancelText = 'İptal',
  onConfirm,
  onCancel,
  variant = 'danger',
}: ConfirmDialogProps) {
  if (!show) return null;

  const variantClasses = {
    danger: {
      icon: 'bi-exclamation-triangle-fill',
      iconColor: 'text-danger',
      button: 'btn-danger',
    },
    warning: {
      icon: 'bi-exclamation-triangle-fill',
      iconColor: 'text-warning',
      button: 'btn-warning',
    },
    info: {
      icon: 'bi-info-circle-fill',
      iconColor: 'text-info',
      button: 'btn-info',
    },
  };

  const variantStyle = variantClasses[variant];

  return (
    <>
      {show && (
        <div
          className="modal fade show"
          style={{ display: 'block' }}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-body p-4">
                <div className="text-center mb-4">
                  <div className={`mb-3 ${variantStyle.iconColor}`}>
                    <i className={`bi ${variantStyle.icon} fs-1`}></i>
                  </div>
                  <h5 className="modal-title fw-bold mb-2">{title}</h5>
                  <p className="text-muted mb-0">{message}</p>
                </div>
                <div className="d-flex gap-3 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={onCancel}
                    style={{ minWidth: '120px' }}
                  >
                    {cancelText}
                  </button>
                  <button
                    type="button"
                    className={`btn ${variantStyle.button} text-white`}
                    onClick={onConfirm}
                    style={{ minWidth: '120px' }}
                  >
                    {confirmText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {show && (
        <div
          className="modal-backdrop fade show"
          onClick={onCancel}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        ></div>
      )}
    </>
  );
}

