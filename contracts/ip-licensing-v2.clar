;; ip-licensing-v2 (same logic as v1, new name for redeploy)

(define-constant ERR_UNAUTHORIZED u100)
(define-constant ERR_NOT_FOUND u101)
(define-constant ERR_INACTIVE u102)
(define-constant ERR_TRANSFER_DISABLED u103)

(define-data-var last-work-id uint u0)
(define-data-var last-license-id uint u0)
(define-data-var last-template-id uint u0)

(define-data-var admin principal tx-sender)

(define-map works { id: uint } { owner: principal, uri: (string-utf8 256) })
(define-map templates { id: uint } { creator: principal, price-ustx: uint, duration-blocks: uint, terms: (string-utf8 256), active: bool })
(define-map license-owners { id: uint } { owner: principal })
(define-map license-uris { id: uint } { uri: (string-utf8 256) })
(define-map license-template { id: uint } { template-id: uint })
(define-map license-work { id: uint } { work-id: uint })
(define-map license-revoked { id: uint } { revoked: bool })

(define-private (next-work-id) (begin (var-set last-work-id (+ (var-get last-work-id) u1)) (var-get last-work-id)))
(define-private (next-template-id) (begin (var-set last-template-id (+ (var-get last-template-id) u1)) (var-get last-template-id)))
(define-private (next-license-id) (begin (var-set last-license-id (+ (var-get last-license-id) u1)) (var-get last-license-id)))

(define-read-only (is-admin (p principal)) (is-eq p (var-get admin)))

(define-public (set-admin (new-admin principal))
  (begin (try! (if (is-admin tx-sender) (ok true) (err ERR_UNAUTHORIZED))) (var-set admin new-admin) (ok true)))

(define-public (register-work (metadata-uri (string-utf8 256)))
  (let ((id (next-work-id))) (begin (map-set works { id: id } { owner: tx-sender, uri: metadata-uri }) (ok id))))

(define-read-only (get-work (work-id uint)) (ok (map-get? works { id: work-id })))

(define-public (create-template (price-ustx uint) (duration-blocks uint) (terms (string-utf8 256)))
  (let ((id (next-template-id)))
    (begin (map-set templates { id: id } { creator: tx-sender, price-ustx: price-ustx, duration-blocks: duration-blocks, terms: terms, active: true }) (ok id))))

(define-public (set-template-active (template-id uint) (active bool))
  (let ((tpl (unwrap! (map-get? templates { id: template-id }) (err ERR_NOT_FOUND))))
    (begin (try! (if (is-eq (get creator tpl) tx-sender) (ok true) (err ERR_UNAUTHORIZED)))
           (map-set templates { id: template-id } { creator: (get creator tpl), price-ustx: (get price-ustx tpl), duration-blocks: (get duration-blocks tpl), terms: (get terms tpl), active: active })
           (ok true))))

(define-public (transfer (token-id uint) (sender principal) (recipient principal)) (err ERR_TRANSFER_DISABLED))
(define-read-only (get-owner (token-id uint)) (match (map-get? license-owners { id: token-id }) o (ok (some (get owner o))) (ok none)))
(define-read-only (get-last-token-id) (ok (var-get last-license-id)))
(define-read-only (get-token-uri (token-id uint)) (match (map-get? license-uris { id: token-id }) u (ok (some (get uri u))) (ok none)))

(define-public (purchase-license (template-id uint) (work-id uint) (license-uri (string-utf8 256)))
  (let ((tpl (unwrap! (map-get? templates { id: template-id }) (err ERR_NOT_FOUND))))
    (begin (try! (if (get active tpl) (ok true) (err ERR_INACTIVE)))
           (try! (stx-transfer? (get price-ustx tpl) tx-sender (get creator tpl)))
           (let ((id (next-license-id)))
             (begin (map-set license-owners { id: id } { owner: tx-sender })
                    (map-set license-uris { id: id } { uri: license-uri })
                    (map-set license-template { id: id } { template-id: template-id })
                    (map-set license-work { id: id } { work-id: work-id })
                    (map-set license-revoked { id: id } { revoked: false })
                    (ok id))))))

(define-public (revoke (license-id uint))
  (let ((tpl-id (get template-id (unwrap! (map-get? license-template { id: license-id }) (err ERR_NOT_FOUND)))))
    (let ((tpl (unwrap! (map-get? templates { id: tpl-id }) (err ERR_NOT_FOUND))))
      (begin (try! (if (is-eq (get creator tpl) tx-sender) (ok true) (err ERR_UNAUTHORIZED)))
             (map-set license-revoked { id: license-id } { revoked: true })
             (ok true)))))

(define-read-only (is-revoked (license-id uint)) (ok (get revoked (default-to { revoked: false } (map-get? license-revoked { id: license-id })))))


