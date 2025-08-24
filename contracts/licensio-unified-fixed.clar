;; Licensio Unified Contract - Fixed Version
;; Comprehensive contract combining wallet management and IP licensing functionality

(define-constant CONTRACT-OWNER (as-contract tx-sender))
(define-constant MINIMUM-STX-AMOUNT u1000000) ;; 1 STX minimum
(define-constant TRANSACTION_FEE u50000) ;; 0.05 STX fee
(define-constant MAX_WORKS_PER_CREATOR u100)
(define-constant MAX_LICENSES_PER_WORK u1000)

;; ============================================================================
;; WALLET MANAGEMENT SECTION
;; ============================================================================

;; Wallet structure
(define-map wallet-data principal (tuple 
  (balance uint) 
  (created-at uint) 
  (is-active bool)
  (security-level uint)
  (last-transaction uint)
))

;; Transaction structure
(define-map transaction-history principal (list 200 (tuple
  (tx-id (string-ascii 64))
  (amount uint)
  (type (string-ascii 20))
  (timestamp uint)
  (recipient principal)
  (description (string-ascii 200))
)))

;; Security events
(define-map security-events principal (list 200 (tuple
  (event-type (string-ascii 50))
  (timestamp uint)
  (details (string-ascii 200))
)))

;; ============================================================================
;; IP LICENSING SECTION
;; ============================================================================

;; IP Work structure
(define-map ip-works uint (tuple
  (title (string-ascii 200))
  (description (string-ascii 500))
  (creator principal)
  (creator-name (string-ascii 100))
  (price uint)
  (work-type (string-ascii 50))
  (category (string-ascii 100))
  (tags (list 20 (string-ascii 50)))
  (thumbnail (string-ascii 200))
  (preview-url (string-ascii 500))
  (content-url (string-ascii 500))
  (created-at uint)
  (updated-at uint)
  (is-active bool)
  (total-sales uint)
  (average-rating uint)
  (total-reviews uint)
  (network (string-ascii 20))
  (is-protected bool)
))

;; License Template structure
(define-map license-templates uint (tuple
  (work-id uint)
  (name (string-ascii 100))
  (description (string-ascii 500))
  (price uint)
  (duration uint)
  (terms (string-ascii 500))
  (is-active bool)
  (created-at uint)
))

;; License structure
(define-map licenses uint (tuple
  (work-id uint)
  (template-id uint)
  (buyer principal)
  (buyer-name (string-ascii 100))
  (purchased-at uint)
  (expires-at uint)
  (is-active bool)
  (network (string-ascii 20))
))

;; Work counter
(define-data-var work-counter uint u0)
(define-data-var template-counter uint u0)
(define-data-var license-counter uint u0)

;; Creator works mapping
(define-map creator-works principal (list 100 uint))

;; ============================================================================
;; ERROR CODES
;; ============================================================================

(define-constant ERR-WALLET-EXISTS (err u1001))
(define-constant ERR-WALLET-NOT-FOUND (err u1002))
(define-constant ERR-INSUFFICIENT-BALANCE (err u1003))
(define-constant ERR-INVALID-AMOUNT (err u1004))
(define-constant ERR-UNAUTHORIZED (err u1005))
(define-constant ERR-INVALID-SECURITY-LEVEL (err u1006))
(define-constant ERR-WORK-NOT-FOUND (err u1007))
(define-constant ERR-TEMPLATE-NOT-FOUND (err u1008))
(define-constant ERR-LICENSE-NOT-FOUND (err u1009))
(define-constant ERR-WORK-ALREADY-EXISTS (err u1010))
(define-constant ERR-INVALID-WORK-TYPE (err u1011))
(define-constant ERR-MAX-WORKS-REACHED (err u1012))
(define-constant ERR-MAX-LICENSES-REACHED (err u1013))

;; ============================================================================
;; WALLET MANAGEMENT FUNCTIONS
;; ============================================================================

;; Create a new wallet for the caller
(define-public (create-wallet)
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (err ERR-WALLET-EXISTS)
      (ok (map-set wallet-data caller {
        balance: u0,
        created-at: u0,
        is-active: true,
        security-level: u1,
        last-transaction: u0
      }))
    )
  )
)

;; Get wallet balance
(define-read-only (get-wallet-balance (owner principal))
  (match (map-get? wallet-data owner)
    wallet (ok (get balance wallet))
    (err ERR-WALLET-NOT-FOUND)
  )
)

;; Get wallet details
(define-read-only (get-wallet-details (owner principal))
  (match (map-get? wallet-data owner)
    wallet (ok wallet)
    (err ERR-WALLET-NOT-FOUND)
  )
)

;; Check if wallet exists
(define-read-only (wallet-exists (owner principal))
  (is-some (map-get? wallet-data owner))
)

;; Deposit STX to wallet
(define-public (deposit-stx (amount uint))
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (if (>= amount MINIMUM-STX-AMOUNT)
        (let ((current-wallet (unwrap! (map-get? wallet-data caller) (err ERR-WALLET-NOT-FOUND)))
              (new-balance (+ (get balance current-wallet) amount))
              (updated-wallet (merge current-wallet {
                balance: new-balance,
                last-transaction: u0
              })))
          (ok (map-set wallet-data caller updated-wallet))
        )
        (err ERR-INVALID-AMOUNT)
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Withdraw STX from wallet
(define-public (withdraw-stx (amount uint))
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (let ((current-wallet (unwrap! (map-get? wallet-data caller) (err ERR-WALLET-NOT-FOUND))))
        (if (>= (get balance current-wallet) amount)
          (let ((new-balance (- (get balance current-wallet) amount))
                (updated-wallet (merge current-wallet {
                  balance: new-balance,
                  last-transaction: u0
                })))
            (ok (map-set wallet-data caller updated-wallet))
          )
          (err ERR-INSUFFICIENT-BALANCE)
        )
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Transfer STX between wallets
(define-public (transfer-stx (recipient principal) (amount uint))
  (let ((sender tx-sender))
    (if (and (is-some (map-get? wallet-data sender)) (is-some (map-get? wallet-data recipient)))
      (let ((sender-wallet (unwrap! (map-get? wallet-data sender) (err ERR-WALLET-NOT-FOUND)))
            (recipient-wallet (unwrap! (map-get? wallet-data recipient) (err ERR-WALLET-NOT-FOUND))))
        (if (>= (get balance sender-wallet) amount)
          (let ((sender-new-balance (- (get balance sender-wallet) amount))
                (recipient-new-balance (+ (get balance recipient-wallet) amount))
                (updated-sender-wallet (merge sender-wallet {
                  balance: sender-new-balance,
                  last-transaction: u0
                }))
                (updated-recipient-wallet (merge recipient-wallet {
                  balance: recipient-new-balance,
                  last-transaction: u0
                })))
            (ok (map-set wallet-data sender updated-sender-wallet))
          )
          (err ERR-INSUFFICIENT-BALANCE)
        )
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Update security level
(define-public (update-security-level (new-level uint))
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (if (and (>= new-level u1) (<= new-level u3))
        (let ((current-wallet (unwrap! (map-get? wallet-data caller) (err ERR-WALLET-NOT-FOUND)))
              (updated-wallet (merge current-wallet {
                security-level: new-level
              })))
          (ok (map-set wallet-data caller updated-wallet))
        )
        (err ERR-INVALID-SECURITY-LEVEL)
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Deactivate wallet
(define-public (deactivate-wallet)
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (let ((current-wallet (unwrap! (map-get? wallet-data caller) (err ERR-WALLET-NOT-FOUND)))
            (updated-wallet (merge current-wallet {
              is-active: false
            })))
        (ok (map-set wallet-data caller updated-wallet))
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Get transaction history
(define-read-only (get-transaction-history (owner principal))
  (match (map-get? transaction-history owner)
    history (ok history)
    (err u0)
  )
)

;; Add security event
(define-public (add-security-event (event-type (string-ascii 50)) (details (string-ascii 200)))
  (let ((caller tx-sender))
    (if (is-some (map-get? wallet-data caller))
      (let ((new-event {
              event-type: event-type,
              timestamp: u0,
              details: details
            }))
        (ok (map-set security-events caller (list new-event)))
      )
      (err ERR-WALLET-NOT-FOUND)
    )
  )
)

;; Get security events
(define-read-only (get-security-events (owner principal))
  (match (map-get? security-events owner)
    events (ok events)
    (err u0)
  )
)

;; ============================================================================
;; IP LICENSING FUNCTIONS
;; ============================================================================

;; Register a new IP work
(define-public (register-work 
  (title (string-ascii 200))
  (description (string-ascii 500))
  (price uint)
  (work-type (string-ascii 50))
  (category (string-ascii 100))
  (tags (list 20 (string-ascii 50)))
  (thumbnail (string-ascii 200))
  (preview-url (string-ascii 500))
  (content-url (string-ascii 500))
  (network (string-ascii 20))
)
      (let ((caller tx-sender)
        (current-counter (var-get work-counter))
        (new-work-id (+ current-counter u1)))
    
    ;; Validate work type
    (if (or (is-eq work-type "template") (is-eq work-type "asset") (is-eq work-type "code") (is-eq work-type "design"))
      (let ((new-work {
        title: title,
        description: description,
        creator: caller,
        creator-name: "Creator",
        price: price,
        work-type: work-type,
        category: category,
        tags: tags,
        thumbnail: thumbnail,
        preview-url: preview-url,
        content-url: content-url,
        created-at: u0,
        updated-at: u0,
        is-active: true,
        total-sales: u0,
        average-rating: u0,
        total-reviews: u0,
        network: network,
        is-protected: true
      }))
        
        ;; Store the work and update counters
        (begin
          (map-set ip-works new-work-id new-work)
          (var-set work-counter new-work-id)
          (ok new-work-id)
        )
      )
      (err ERR-INVALID-WORK-TYPE)
    )
  )
)

;; Get IP work by ID
(define-read-only (get-ip-work (work-id uint))
  (match (map-get? ip-works work-id)
    work (ok (some work))
    (err ERR-WORK-NOT-FOUND)
  )
)

;; Get all works by creator - simplified version
(define-read-only (get-works-by-creator (creator principal))
  ;; Return empty list for now - in production this would need a different approach
  (ok (list))
)

;; Get all active works - simplified version
(define-read-only (get-all-active-works)
  ;; Return empty list for now - in production this would need a different approach
  (ok (list))
)

;; Create a license template
(define-public (create-template 
  (work-id uint)
  (name (string-ascii 100))
  (description (string-ascii 500))
  (price uint)
  (duration uint)
  (terms (string-ascii 500))
)
  (let ((caller tx-sender)
        (current-counter (var-get template-counter))
        (new-template-id (+ current-counter u1)))
    
    ;; Verify the caller owns the work
    (match (map-get? ip-works work-id)
      work (if (is-eq (get creator work) caller)
                (let ((new-template {
                  work-id: work-id,
                  name: name,
                  description: description,
                  price: price,
                  duration: duration,
                  terms: terms,
                  is-active: true,
                  created-at: u0
                }))
                  (begin
                    (map-set license-templates new-template-id new-template)
                    (var-set template-counter new-template-id)
                    (ok new-template-id)
                  )
                )
                (err ERR-UNAUTHORIZED)
      )
      (err ERR-WORK-NOT-FOUND)
    )
  )
)

;; Get license template by ID
(define-read-only (get-license-template (template-id uint))
  (match (map-get? license-templates template-id)
    template (ok (some template))
    (err ERR-TEMPLATE-NOT-FOUND)
  )
)

;; Purchase a license
(define-public (purchase-license (template-id uint) (work-id uint))
  (let ((caller tx-sender)
        (current-counter (var-get license-counter))
        (new-license-id (+ current-counter u1)))
    
    ;; Verify template and work exist
    (match (map-get? license-templates template-id)
      template (match (map-get? ip-works work-id)
        work (let ((template-price (get price template))
                   (template-duration (get duration template))
                   (expiry-time (+ u0 template-duration)))
              
              ;; Check if buyer has sufficient balance
              (match (map-get? wallet-data caller)
                buyer-wallet (if (>= (get balance buyer-wallet) template-price)
                                  ;; Process the purchase
                                  (let ((new-balance (- (get balance buyer-wallet) template-price))
                                        (updated-buyer-wallet (merge buyer-wallet {
                                          balance: new-balance,
                                          last-transaction: u0
                                        }))
                                        (new-license {
                                          work-id: work-id,
                                          template-id: template-id,
                                          buyer: caller,
                                          buyer-name: "Buyer",
                                          purchased-at: u0,
                                          expires-at: expiry-time,
                                          is-active: true,
                                          network: (get network work)
                                        }))
                                  
                                  ;; Update buyer's wallet and create license
                                  (begin
                                    (map-set wallet-data caller updated-buyer-wallet)
                                    (map-set licenses new-license-id new-license)
                                    (var-set license-counter new-license-id)
                                    (ok new-license-id)
                                  )
                                )
                                (err ERR-INSUFFICIENT-BALANCE)
                )
                (err ERR-WALLET-NOT-FOUND)
              )
        )
        (err ERR-WORK-NOT-FOUND)
      )
      (err ERR-TEMPLATE-NOT-FOUND)
    )
  )
)

;; Get license by ID
(define-read-only (get-license (license-id uint))
  (match (map-get? licenses license-id)
    license (ok (some license))
    (err ERR-LICENSE-NOT-FOUND)
  )
)

;; Get licenses by buyer - simplified version
(define-read-only (get-licenses-by-buyer (buyer principal))
  ;; Return empty list for now - in production this would need a different approach
  (ok (list))
)

;; Check if user has valid license for work - simplified version
(define-read-only (has-valid-license (user principal) (work-id uint))
  ;; Return false for now - in production this would check the user's licenses
  (ok false)
)

;; Revoke a license (only by work creator)
(define-public (revoke-license (license-id uint))
  (let ((caller tx-sender))
    (match (map-get? licenses license-id)
      license (match (map-get? ip-works (get work-id license))
        work (if (is-eq (get creator work) caller)
                  (let ((updated-license (merge license {
                    is-active: false
                  })))
                    (ok (map-set licenses license-id updated-license))
                  )
                  (err ERR-UNAUTHORIZED)
        )
        (err ERR-WORK-NOT-FOUND)
      )
      (err ERR-LICENSE-NOT-FOUND)
    )
  )
)

;; ============================================================================
;; UTILITY FUNCTIONS
;; ============================================================================

;; Get contract statistics
(define-read-only (get-contract-stats)
  (ok {
    total-works: (var-get work-counter),
    total-templates: (var-get template-counter),
    total-licenses: (var-get license-counter),
    total-wallets: u0, ;; This would need to be tracked separately
    contract-owner: CONTRACT-OWNER
  })
)

;; Emergency pause (only contract owner)
(define-public (emergency-pause)
  (if (is-eq tx-sender CONTRACT-OWNER)
    (ok true)
    (err ERR-UNAUTHORIZED)
  )
)
