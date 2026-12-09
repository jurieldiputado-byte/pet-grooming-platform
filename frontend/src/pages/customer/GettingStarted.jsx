import { Link } from 'react-router-dom'
import pawcareLogo from '../../assets/pawcare-logo.jpg'
import AlertBanner from '../../components/AlertBanner'
import {
    ArrowRightIcon,
    CalendarIcon,
    ClipboardIcon,
    PawIcon,
} from '../../components/Icons'

function GettingStarted() {
    const steps = [
        {
            number: '01',
            icon: <PawIcon size={20} />,
            title: 'Register Your Pet',
            description: "Add your pet's information so PawCare knows who will receive the grooming service.",
            details: "Prepare your pet's name, type, breed, gender, height, weight, and birth date."
        },
        {
            number: '02',
            icon: <ClipboardIcon size={20} />,
            title: 'Review Your Pet Information',
            description: 'Make sure the details you entered are correct before continuing.',
            details: 'You can update your pet information later from the My Pets page.'
        },
        {
            number: '03',
            icon: <CalendarIcon size={20} />,
            title: 'Book an Appointment',
            description: 'Choose a grooming service, groomer, date, and available time.',
            details: 'Once your pet is registered, you can proceed with your appointment.'
        }
    ]

    return (
        <div className="auth-container" style={{ alignItems: 'flex-start', paddingTop: '36px' }}>
            <div style={{ width: '100%', maxWidth: '820px', margin: '0 auto' }}>

                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '14px',
                    marginBottom: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                            src={pawcareLogo}
                            alt="PawCare Logo"
                            style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '12px',
                                objectFit: 'cover',
                                border: '1px solid var(--pc-border)'
                            }}
                        />
                        <div>
                            <h2 style={{ margin: 0, fontSize: '20px', color: 'var(--pc-forest)' }}>
                                PawCare
                            </h2>
                            <small style={{ color: 'var(--pc-text-muted)' }}>
                                Pet Grooming Appointment Platform
                            </small>
                        </div>
                    </div>

                    <Link to="/login" className="pc-btn pc-btn-secondary pc-btn-sm">
                        Back to Login
                    </Link>
                </header>

                <main className="pc-card" style={{ padding: 'clamp(24px, 4vw, 38px)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                        <div style={{
                            width: '58px',
                            height: '58px',
                            margin: '0 auto 14px',
                            borderRadius: '16px',
                            background: 'var(--pc-sage-soft)',
                            border: '1px solid var(--pc-sage-border)',
                            color: 'var(--pc-forest)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <PawIcon size={28} />
                        </div>

                        <h1 style={{
                            fontSize: 'clamp(24px, 3vw, 30px)',
                            margin: '0 0 10px',
                            color: 'var(--pc-text)'
                        }}>
                            Welcome to PawCare!
                        </h1>

                        <p style={{
                            margin: '0 auto',
                            maxWidth: '520px',
                            color: 'var(--pc-text-secondary)',
                            lineHeight: 1.65
                        }}>
                            Let&apos;s get your pet ready for their first grooming
                            appointment. Follow these three simple steps.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '14px' }}>
                        {steps.map(step => (
                            <div
                                key={step.number}
                                style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '16px',
                                    padding: '18px',
                                    border: '1px solid var(--pc-border)',
                                    borderRadius: 'var(--pc-radius-md)',
                                    background: 'var(--pc-bg)'
                                }}
                            >
                                <div style={{
                                    background: 'var(--pc-forest)',
                                    color: '#ffffff',
                                    borderRadius: '50%',
                                    width: '38px',
                                    height: '38px',
                                    minWidth: '38px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '13px'
                                }}>
                                    {step.number}
                                </div>

                                <div style={{
                                    width: '38px',
                                    height: '38px',
                                    minWidth: '38px',
                                    borderRadius: 'var(--pc-radius-sm)',
                                    background: 'var(--pc-sage-soft)',
                                    color: 'var(--pc-forest)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {step.icon}
                                </div>

                                <div style={{ minWidth: 0 }}>
                                    <h3 style={{ margin: '0 0 6px', fontSize: '16px' }}>
                                        {step.title}
                                    </h3>

                                    <p style={{
                                        margin: '0 0 6px',
                                        color: 'var(--pc-text-secondary)',
                                        fontSize: '14px',
                                        lineHeight: 1.55
                                    }}>
                                        {step.description}
                                    </p>

                                    <small style={{ color: 'var(--pc-text-muted)', fontSize: '12.5px' }}>
                                        {step.details}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        textAlign: 'center',
                        marginTop: '28px'
                    }}>
                        <p style={{ color: 'var(--pc-text-muted)', marginBottom: '12px', fontSize: '14px' }}>
                            Ready? Start by registering your pet.
                        </p>

                        <Link
                            to="/customer/pets?firstPet=1"
                            className="pc-btn pc-btn-forest pc-btn-lg"
                        >
                            <span>Register Your Pet</span>
                            <ArrowRightIcon size={17} />
                        </Link>
                    </div>

                    <div style={{ marginTop: '24px' }}>
                        <AlertBanner variant="info">
                            <strong>Need help?</strong> Take your time and follow
                            each step. You can review or update your pet&apos;s details
                            later from your PawCare dashboard.
                        </AlertBanner>
                    </div>
                </main>
            </div>
        </div>
    )
}

export default GettingStarted
