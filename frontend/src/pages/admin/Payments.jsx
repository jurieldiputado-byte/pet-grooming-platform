
import { useEffect, useMemo, useState } from 'react'
import api from '../../api/axios'

function Payments() {
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')

    const [showPaymentModal, setShowPaymentModal] = useState(false)
    const [selectedAppointment, setSelectedAppointment] = useState(null)
    const [saving, setSaving] = useState(false)

    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [referenceNumber, setReferenceNumber] = useState('')
    const [paymentNotes, setPaymentNotes] = useState('')

    const [invoiceAppointment, setInvoiceAppointment] = useState(null)

    const currency = (amount) => {
        return `₱${Number(amount || 0).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`
    }

    const formatDate = (date) => {
        if (!date) return 'Not available'

        const parsed = new Date(`${String(date).slice(0, 10)}T00:00:00`)

        if (Number.isNaN(parsed.getTime())) return date

        return parsed.toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    const formatTime = (time) => {
        if (!time) return 'Not available'

        const [hours, minutes] = String(time).split(':')
        const date = new Date()
        date.setHours(Number(hours), Number(minutes), 0, 0)

        return date.toLocaleTimeString('en-PH', {
            hour: 'numeric',
            minute: '2-digit',
        })
    }

    const formatDateTime = (date) => {
        if (!date) return 'Not available'

        const parsed = new Date(date)

        if (Number.isNaN(parsed.getTime())) return date

        return parsed.toLocaleString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        })
    }

    const getGroomerName = (appointment) => {
        return (
            appointment?.groomer_profile?.user?.name ||
            appointment?.groomerProfile?.user?.name ||
            appointment?.groomer?.name ||
            'Not assigned'
        )
    }

    const getPaymentStatus = (appointment) => {
        return appointment?.payment?.status === 'paid' ? 'paid' : 'unpaid'
    }

    const fetchPayments = async () => {
        try {
            setError('')

            const response = await api.get('/payments')

            const records = response.data?.payments

            setAppointments(Array.isArray(records) ? records : [])
        } catch (err) {
            console.error('Payment loading error:', err)

            setError(
                err.response?.data?.message ||
                'Unable to load payment records. Please check your connection and try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPayments()
    }, [])

    const paidAppointments = useMemo(
        () => appointments.filter(item => getPaymentStatus(item) === 'paid'),
        [appointments]
    )

    const unpaidAppointments = useMemo(
        () => appointments.filter(item => getPaymentStatus(item) === 'unpaid'),
        [appointments]
    )

    const totalCollected = useMemo(
        () => paidAppointments.reduce(
            (total, item) => total + Number(item.payment?.amount || 0),
            0
        ),
        [paidAppointments]
    )

    const filteredAppointments = useMemo(() => {
        const term = search.trim().toLowerCase()

        return appointments.filter(item => {
            const status = getPaymentStatus(item)

            const matchesFilter =
                filter === 'all' || status === filter

            const searchableText = [
                item.user?.name,
                item.user?.email,
                item.pet?.name,
                item.service?.name,
                getGroomerName(item),
                item.id,
            ].join(' ').toLowerCase()

            const matchesSearch =
                !term || searchableText.includes(term)

            return matchesFilter && matchesSearch
        })
    }, [appointments, search, filter])

    const openPaymentModal = (appointment) => {
        setSelectedAppointment(appointment)
        setPaymentMethod('cash')
        setReferenceNumber('')
        setPaymentNotes('')
        setError('')
        setSuccess('')
        setShowPaymentModal(true)
    }

    const closePaymentModal = () => {
        if (saving) return

        setShowPaymentModal(false)
        setSelectedAppointment(null)
    }

    const submitPayment = async (event) => {
        event.preventDefault()

        if (!selectedAppointment) return

        try {
            setSaving(true)
            setError('')
            setSuccess('')

            await api.post(
                `/appointments/${selectedAppointment.id}/payment`,
                {
                    payment_method: paymentMethod,
                    reference_number: referenceNumber.trim() || null,
                    notes: paymentNotes.trim() || null,
                }
            )

            setShowPaymentModal(false)
            setSelectedAppointment(null)

            setSuccess('Payment recorded successfully.')

            await fetchPayments()
        } catch (err) {
            console.error('Payment recording error:', err)

            const validationErrors = err.response?.data?.errors

            const firstValidationError = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null

            setError(
                firstValidationError ||
                err.response?.data?.message ||
                'Unable to record payment. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const openInvoice = (appointment) => {
        setInvoiceAppointment(appointment)
    }

    const closeInvoice = () => {
        setInvoiceAppointment(null)
    }

    
const printInvoice = () => {
    const invoiceElement = document.querySelector('.invoice-print-area')

    if (!invoiceElement) {
        setError('Unable to find the invoice. Please open it again.')
        return
    }

    const printWindow = window.open('', '_blank', 'width=900,height=700')

    if (!printWindow) {
        setError('Please allow pop-ups to print the invoice.')
        return
    }

    const invoiceHTML = invoiceElement.innerHTML

    printWindow.document.open()
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>PawCare Invoice</title>
            <meta charset="UTF-8">
            <style>
                @page {
                    size: A4;
                    margin: 15mm;
                }

                * {
                    box-sizing: border-box;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                html, body {
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    background: white;
                    color: #263238;
                    font-family: Arial, sans-serif;
                }

                .invoice-print-area {
                    width: 100% !important;
                    max-width: 180mm !important;
                    max-height: none !important;
                    height: auto !important;
                    margin: 0 auto !important;
                    padding: 0 !important;
                    overflow: visible !important;
                    border: none !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    background: white !important;
                }

                .no-print {
                    display: none !important;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                tr, td, th {
                    page-break-inside: avoid;
                }

                @media print {
                    body {
                        margin: 0;
                    }
                }
            </style>
        </head>
        <body>
            <div class="invoice-print-area">
                ${invoiceHTML}
            </div>
            <script>
                window.onload = function () {
                    window.focus()
                    window.print()
                }
            <\/script>
        </body>
        </html>
    `)
    printWindow.document.close()
}


    const getPaymentMethodLabel = (method) => {
        const methods = {
            cash: 'Cash',
            gcash: 'GCash',
            bank_transfer: 'Bank Transfer',
            other: 'Other',
        }

        return methods[method] || method || 'Not specified'
    }

    const styles = {
        page: {
            padding: '25px',
            maxWidth: '1500px',
            margin: '0 auto',
            color: '#263238',
        },
        heading: {
            margin: '0 0 8px',
            fontSize: '28px',
            fontWeight: '800',
            color: '#263238',
        },
        subtitle: {
            color: '#718096',
            margin: '0 0 25px',
            fontSize: '14px',
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '25px',
        },
        statCard: {
            background: '#fff',
            border: '1px solid #e8edf0',
            borderRadius: '14px',
            padding: '20px',
            boxShadow: '0 3px 12px rgba(0,0,0,0.035)',
        },
        statLabel: {
            color: '#718096',
            fontSize: '13px',
            marginBottom: '10px',
        },
        statValue: {
            fontSize: '25px',
            fontWeight: '800',
            color: '#263238',
        },
        panel: {
            background: '#fff',
            border: '1px solid #e8edf0',
            borderRadius: '14px',
            padding: '20px',
            boxShadow: '0 3px 12px rgba(0,0,0,0.035)',
        },
        controls: {
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '20px',
        },
        input: {
            padding: '11px 13px',
            border: '1px solid #dce3e8',
            borderRadius: '8px',
            fontSize: '14px',
            outline: 'none',
            minWidth: '180px',
        },
        select: {
            padding: '11px 13px',
            border: '1px solid #dce3e8',
            borderRadius: '8px',
            background: '#fff',
            fontSize: '14px',
        },
        tableWrap: {
            width: '100%',
            overflowX: 'auto',
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '950px',
        },
        th: {
            textAlign: 'left',
            padding: '13px 12px',
            background: '#f7f9fa',
            color: '#64748b',
            fontSize: '12px',
            textTransform: 'uppercase',
            borderBottom: '1px solid #e8edf0',
            whiteSpace: 'nowrap',
        },
        td: {
            padding: '15px 12px',
            borderBottom: '1px solid #edf0f2',
            fontSize: '13px',
            verticalAlign: 'middle',
        },
        button: {
            border: 'none',
            borderRadius: '7px',
            padding: '9px 12px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '700',
            whiteSpace: 'nowrap',
        },
        primaryButton: {
            background: '#237a57',
            color: '#fff',
        },
        secondaryButton: {
            background: '#e8f1ed',
            color: '#237a57',
        },
        badge: {
            display: 'inline-block',
            padding: '6px 10px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: '800',
            textTransform: 'uppercase',
        },
        overlay: {
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.60)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            zIndex: 9999,
            overflowY: 'auto',
        },
        modal: {
            background: '#fff',
            width: '100%',
            maxWidth: '520px',
            borderRadius: '15px',
            padding: '25px',
            maxHeight: '90vh',
            overflowY: 'auto',
        },
        field: {
            display: 'flex',
            flexDirection: 'column',
            gap: '7px',
            marginBottom: '16px',
        },
        fieldLabel: {
            fontSize: '13px',
            fontWeight: '700',
            color: '#475569',
        },
        fieldInput: {
            width: '100%',
            boxSizing: 'border-box',
            padding: '11px 12px',
            border: '1px solid #dce3e8',
            borderRadius: '8px',
            fontSize: '14px',
        },
        alert: {
            padding: '12px 15px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '13px',
        },
    }

    return (
        <div style={styles.page}>
            <style>{`
                @media (max-width: 650px) {
                    .payments-page {
                        padding: 15px !important;
                    }
                    .payments-heading {
                        font-size: 23px !important;
                    }
                }

                @media print {
                    @page {
                        size: A4;
                        margin: 15mm;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    .invoice-print-area,
                    .invoice-print-area * {
                        visibility: visible !important;
                    }

                    .invoice-print-area {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        background: white !important;
                        color: black !important;
                        box-shadow: none !important;
                        border: none !important;
                    }

                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

            <h1 className="payments-heading" style={styles.heading}>
                Payment Management
            </h1>

            <p style={styles.subtitle}>
                Track customer payments and generate appointment invoices.
            </p>

            {error && (
                <div style={{
                    ...styles.alert,
                    background: '#fff0f0',
                    color: '#b42318',
                    border: '1px solid #fecaca',
                }}>
                    {error}
                </div>
            )}

            {success && (
                <div style={{
                    ...styles.alert,
                    background: '#ecfdf3',
                    color: '#067647',
                    border: '1px solid #abefc6',
                }}>
                    {success}
                </div>
            )}

            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <div style={styles.statLabel}>Total Appointments</div>
                    <div style={styles.statValue}>{appointments.length}</div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>Paid Appointments</div>
                    <div style={{ ...styles.statValue, color: '#16804a' }}>
                        {paidAppointments.length}
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>Unpaid Appointments</div>
                    <div style={{ ...styles.statValue, color: '#c47b13' }}>
                        {unpaidAppointments.length}
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>Total Collected Income</div>
                    <div style={{ ...styles.statValue, color: '#237a57' }}>
                        {currency(totalCollected)}
                    </div>
                </div>
            </div>

            <div style={styles.panel}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '18px',
                }}>
                    <h2 style={{
                        margin: 0,
                        fontSize: '19px',
                        fontWeight: '800',
                    }}>
                        Appointment Payments
                    </h2>

                    <button
                        type="button"
                        onClick={fetchPayments}
                        style={{
                            ...styles.button,
                            ...styles.secondaryButton,
                            padding: '10px 15px',
                        }}
                    >
                        ↻ Refresh
                    </button>
                </div>

                <div style={styles.controls}>
                    <input
                        type="text"
                        placeholder="Search customer, pet, service..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        style={{
                            ...styles.input,
                            flex: '1 1 250px',
                        }}
                    />

                    <select
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        style={styles.select}
                    >
                        <option value="all">All Payments</option>
                        <option value="paid">Paid</option>
                        <option value="unpaid">Unpaid</option>
                    </select>
                </div>

                {loading ? (
                    <div style={{
                        padding: '45px 15px',
                        textAlign: 'center',
                        color: '#64748b',
                    }}>
                        Loading payment records...
                    </div>
                ) : filteredAppointments.length === 0 ? (
                    <div style={{
                        padding: '45px 15px',
                        textAlign: 'center',
                        color: '#64748b',
                    }}>
                        <div style={{ fontSize: '35px', marginBottom: '10px' }}>
                            💳
                        </div>
                        <strong>No payment records found.</strong>
                        <p style={{ fontSize: '13px' }}>
                            Try changing your search or filter.
                        </p>
                    </div>
                ) : (
                    <div style={styles.tableWrap}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Appointment</th>
                                    <th style={styles.th}>Customer</th>
                                    <th style={styles.th}>Pet</th>
                                    <th style={styles.th}>Service</th>
                                    <th style={styles.th}>Groomer</th>
                                    <th style={styles.th}>Date</th>
                                    <th style={styles.th}>Amount</th>
                                    <th style={styles.th}>Payment Status</th>
                                    <th style={styles.th}>Method</th>
                                    <th style={styles.th}>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAppointments.map(appointment => {
                                    const isPaid =
                                        getPaymentStatus(appointment) === 'paid'

                                    const isCompleted =
                                        appointment.status === 'completed'

                                    return (
                                        <tr key={appointment.id}>
                                            <td style={styles.td}>
                                                <strong>#{appointment.id}</strong>
                                            </td>

                                            <td style={styles.td}>
                                                <strong>
                                                    {appointment.user?.name || 'Unknown'}
                                                </strong>
                                                <div style={{
                                                    color: '#94a3b8',
                                                    fontSize: '11px',
                                                    marginTop: '3px',
                                                }}>
                                                    {appointment.user?.email || ''}
                                                </div>
                                            </td>

                                            <td style={styles.td}>
                                                {appointment.pet?.name || 'Unknown'}
                                            </td>

                                            <td style={styles.td}>
                                                {appointment.service?.name || 'Unknown'}
                                            </td>

                                            <td style={styles.td}>
                                                {getGroomerName(appointment)}
                                            </td>

                                            <td style={styles.td}>
                                                {formatDate(appointment.appointment_date)}
                                                <div style={{
                                                    color: '#94a3b8',
                                                    fontSize: '11px',
                                                    marginTop: '3px',
                                                }}>
                                                    {formatTime(appointment.start_time)}
                                                </div>
                                            </td>

                                            <td style={{
                                                ...styles.td,
                                                fontWeight: '800',
                                            }}>
                                                {currency(
                                                    appointment.payment?.amount ??
                                                    appointment.total_price
                                                )}
                                            </td>

                                            <td style={styles.td}>
                                                <span style={{
                                                    ...styles.badge,
                                                    background: isPaid
                                                        ? '#dcfce7'
                                                        : '#fff0cf',
                                                    color: isPaid
                                                        ? '#166534'
                                                        : '#9a6700',
                                                }}>
                                                    {isPaid ? 'Paid' : 'Unpaid'}
                                                </span>
                                            </td>

                                            <td style={styles.td}>
                                                {isPaid
                                                    ? getPaymentMethodLabel(
                                                        appointment.payment?.payment_method
                                                    )
                                                    : '—'}
                                            </td>

                                            <td style={styles.td}>
                                                <div style={{
                                                    display: 'flex',
                                                    gap: '7px',
                                                    flexWrap: 'wrap',
                                                }}>
                                                    {isPaid ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => openInvoice(appointment)}
                                                            style={{
                                                                ...styles.button,
                                                                background: '#e8f1ed',
                                                                color: '#237a57',
                                                            }}
                                                        >
                                                            View Invoice
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            disabled={!isCompleted}
                                                            onClick={() => openPaymentModal(appointment)}
                                                            title={
                                                                isCompleted
                                                                    ? 'Record payment'
                                                                    : 'Only completed appointments can be paid'
                                                            }
                                                            style={{
                                                                ...styles.button,
                                                                background: isCompleted
                                                                    ? '#237a57'
                                                                    : '#e2e8f0',
                                                                color: isCompleted
                                                                    ? '#fff'
                                                                    : '#94a3b8',
                                                                cursor: isCompleted
                                                                    ? 'pointer'
                                                                    : 'not-allowed',
                                                            }}
                                                        >
                                                            Mark as Paid
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div style={{
                    marginTop: '15px',
                    color: '#94a3b8',
                    fontSize: '12px',
                }}>
                    Showing {filteredAppointments.length} of {appointments.length} appointments
                </div>
            </div>

            {showPaymentModal && selectedAppointment && (
                <div style={styles.overlay} onClick={closePaymentModal}>
                    <div
                        style={styles.modal}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2 style={{
                            margin: '0 0 8px',
                            fontSize: '21px',
                        }}>
                            Record Payment
                        </h2>

                        <p style={{
                            margin: '0 0 20px',
                            color: '#718096',
                            fontSize: '13px',
                        }}>
                            Appointment #{selectedAppointment.id}
                        </p>

                        <div style={{
                            background: '#f7f9fa',
                            padding: '15px',
                            borderRadius: '9px',
                            marginBottom: '20px',
                            fontSize: '13px',
                            lineHeight: 1.8,
                        }}>
                            <div>
                                <strong>Customer:</strong>{' '}
                                {selectedAppointment.user?.name || 'Unknown'}
                            </div>
                            <div>
                                <strong>Pet:</strong>{' '}
                                {selectedAppointment.pet?.name || 'Unknown'}
                            </div>
                            <div>
                                <strong>Service:</strong>{' '}
                                {selectedAppointment.service?.name || 'Unknown'}
                            </div>
                            <div>
                                <strong>Amount to Pay:</strong>{' '}
                                <span style={{
                                    color: '#237a57',
                                    fontWeight: '800',
                                    fontSize: '17px',
                                }}>
                                    {currency(selectedAppointment.total_price)}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={submitPayment}>
                            <div style={styles.field}>
                                <label style={styles.fieldLabel}>
                                    Payment Method *
                                </label>

                                <select
                                    value={paymentMethod}
                                    onChange={(event) => setPaymentMethod(event.target.value)}
                                    style={styles.fieldInput}
                                    required
                                >
                                    <option value="cash">Cash</option>
                                    <option value="gcash">GCash</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.fieldLabel}>
                                    Reference Number (Optional)
                                </label>

                                <input
                                    type="text"
                                    value={referenceNumber}
                                    onChange={(event) => setReferenceNumber(event.target.value)}
                                    placeholder="Enter transaction reference"
                                    maxLength={255}
                                    style={styles.fieldInput}
                                />
                            </div>

                            <div style={styles.field}>
                                <label style={styles.fieldLabel}>
                                    Payment Notes (Optional)
                                </label>

                                <textarea
                                    value={paymentNotes}
                                    onChange={(event) => setPaymentNotes(event.target.value)}
                                    placeholder="Additional payment details..."
                                    rows={3}
                                    maxLength={1000}
                                    style={{
                                        ...styles.fieldInput,
                                        resize: 'vertical',
                                    }}
                                />
                            </div>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: '10px',
                                marginTop: '22px',
                            }}>
                                <button
                                    type="button"
                                    onClick={closePaymentModal}
                                    disabled={saving}
                                    style={{
                                        ...styles.button,
                                        background: '#edf0f2',
                                        color: '#475569',
                                        padding: '11px 17px',
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        ...styles.button,
                                        ...styles.primaryButton,
                                        padding: '11px 17px',
                                        opacity: saving ? 0.7 : 1,
                                    }}
                                >
                                    {saving ? 'Saving...' : 'Confirm Payment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {invoiceAppointment && (
                <div style={styles.overlay} onClick={closeInvoice}>
                    <div
                        className="invoice-print-area"
                        onClick={(event) => event.stopPropagation()}
                        style={{
                            ...styles.modal,
                            maxWidth: '720px',
                            padding: '35px',
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '15px',
                            borderBottom: '2px solid #237a57',
                            paddingBottom: '20px',
                            marginBottom: '25px',
                        }}>
                            <div>
                                <h1 style={{
                                    margin: 0,
                                    color: '#237a57',
                                    fontSize: '30px',
                                    letterSpacing: '1px',
                                }}>
                                    PawCare
                                </h1>
                                <p style={{
                                    margin: '5px 0 0',
                                    color: '#718096',
                                    fontSize: '13px',
                                }}>
                                    Pet Grooming Appointment Platform
                                </p>
                            </div>

                            <div style={{ textAlign: 'right' }}>
                                <h2 style={{
                                    margin: 0,
                                    fontSize: '22px',
                                }}>
                                    INVOICE
                                </h2>
                                <p style={{
                                    margin: '5px 0',
                                    fontSize: '13px',
                                    color: '#718096',
                                }}>
                                    PC-{invoiceAppointment.payment?.id || invoiceAppointment.id}
                                </p>
                                <p style={{
                                    margin: 0,
                                    fontSize: '12px',
                                    color: '#718096',
                                }}>
                                    {formatDateTime(invoiceAppointment.payment?.paid_at)}
                                </p>
                            </div>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '20px',
                            marginBottom: '25px',
                            fontSize: '13px',
                            lineHeight: 1.8,
                        }}>
                            <div>
                                <strong style={{ color: '#718096' }}>
                                    BILL TO
                                </strong>
                                <div style={{ fontWeight: '800', fontSize: '16px' }}>
                                    {invoiceAppointment.user?.name || 'Unknown'}
                                </div>
                                <div>
                                    {invoiceAppointment.user?.email || ''}
                                </div>
                            </div>

                            <div>
                                <strong style={{ color: '#718096' }}>
                                    APPOINTMENT DETAILS
                                </strong>
                                <div>
                                    Appointment #{invoiceAppointment.id}
                                </div>
                                <div>
                                    Date: {formatDate(invoiceAppointment.appointment_date)}
                                </div>
                                <div>
                                    Time: {formatTime(invoiceAppointment.start_time)}
                                </div>
                            </div>
                        </div>

                        <div style={{
                            background: '#f7f9fa',
                            borderRadius: '9px',
                            padding: '15px',
                            marginBottom: '20px',
                            fontSize: '13px',
                            lineHeight: 1.9,
                        }}>
                            <strong style={{
                                display: 'block',
                                marginBottom: '7px',
                            }}>
                                PET INFORMATION
                            </strong>

                            <div>
                                Pet Name: {invoiceAppointment.pet?.name || 'Unknown'}
                            </div>

                            <div>
                                Groomer: {getGroomerName(invoiceAppointment)}
                            </div>
                        </div>

                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            marginBottom: '25px',
                        }}>
                            <thead>
                                <tr>
                                    <th style={{
                                        textAlign: 'left',
                                        padding: '12px',
                                        background: '#f1f5f9',
                                        fontSize: '12px',
                                    }}>
                                        DESCRIPTION
                                    </th>
                                    <th style={{
                                        textAlign: 'right',
                                        padding: '12px',
                                        background: '#f1f5f9',
                                        fontSize: '12px',
                                    }}>
                                        AMOUNT
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <td style={{
                                        padding: '15px 12px',
                                        borderBottom: '1px solid #e2e8f0',
                                        fontSize: '13px',
                                    }}>
                                        {invoiceAppointment.service?.name || 'Grooming Service'}
                                    </td>

                                    <td style={{
                                        padding: '15px 12px',
                                        borderBottom: '1px solid #e2e8f0',
                                        textAlign: 'right',
                                        fontWeight: '700',
                                    }}>
                                        {currency(invoiceAppointment.payment?.amount)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginBottom: '25px',
                        }}>
                            <div style={{
                                width: '250px',
                                fontSize: '14px',
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: '10px 0',
                                }}>
                                    <strong>Total Paid</strong>
                                    <strong style={{
                                        color: '#237a57',
                                        fontSize: '20px',
                                    }}>
                                        {currency(invoiceAppointment.payment?.amount)}
                                    </strong>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    borderTop: '1px solid #e2e8f0',
                                    paddingTop: '10px',
                                }}>
                                    <span>Payment Method</span>
                                    <strong>
                                        {getPaymentMethodLabel(
                                            invoiceAppointment.payment?.payment_method
                                        )}
                                    </strong>
                                </div>

                                {invoiceAppointment.payment?.reference_number && (
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        gap: '10px',
                                        paddingTop: '8px',
                                    }}>
                                        <span>Reference No.</span>
                                        <strong style={{ wordBreak: 'break-word' }}>
                                            {invoiceAppointment.payment.reference_number}
                                        </strong>
                                    </div>
                                )}
                            </div>
                        </div>

                        {invoiceAppointment.payment?.notes && (
                            <div style={{
                                padding: '12px',
                                background: '#f8fafc',
                                borderRadius: '7px',
                                fontSize: '12px',
                                marginBottom: '20px',
                            }}>
                                <strong>Payment Notes:</strong>
                                <p style={{ margin: '5px 0 0' }}>
                                    {invoiceAppointment.payment.notes}
                                </p>
                            </div>
                        )}

                        <div style={{
                            borderTop: '1px solid #e2e8f0',
                            paddingTop: '18px',
                            textAlign: 'center',
                            color: '#718096',
                            fontSize: '12px',
                        }}>
                            <strong>Thank you for choosing PawCare!</strong>
                            <p style={{ margin: '5px 0 0' }}>
                                This document serves as your payment receipt.
                            </p>
                        </div>

                        <div className="no-print" style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '10px',
                            marginTop: '25px',
                        }}>
                            <button
                                type="button"
                                onClick={closeInvoice}
                                style={{
                                    ...styles.button,
                                    background: '#edf0f2',
                                    color: '#475569',
                                    padding: '11px 18px',
                                }}
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                onClick={printInvoice}
                                style={{
                                    ...styles.button,
                                    ...styles.primaryButton,
                                    padding: '11px 18px',
                                }}
                            >
                                🖨 Print Invoice
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Payments
