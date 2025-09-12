"use client"

import React, { useState, Suspense } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Alert,
    CircularProgress,
    InputAdornment,
    Paper
} from '@mui/material';
import {
    Send,
    Mail,
    VerifiedUser,
    LocationCity,
    Message,
    Backspace,
    Man3
} from '@mui/icons-material';
import {EmailSenderProps} from "../../../types/email";
import {useRouter, useSearchParams} from "next/navigation";
import Image from "next/image";

function EmailSenderContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const applicantInfo: EmailSenderProps["applicantInfo"] = {
        name: searchParams.get("name") ?? "",
        email: searchParams.get("email") ?? "",
    };

    const resumeAnalysis = "Key strengths: Computer Science background, software engineering experience," +
        " strong technical skills in modern technologies.";

    const [emailData, setEmailData] = useState({
        applicantEmail: applicantInfo.email || '',
        applicantName: applicantInfo.name || '',
        position: '',
        company: '',
        customMessage: '',
    });

    const [templateType, setTemplateType] = useState<string>('interview_invitation');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleSendEmail = async () => {
        if (!emailData.applicantEmail || !emailData.applicantName) {
            setResult({ success: false, message: 'Please fill in applicant email and name' });
            return;
        }

        setIsLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/email/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: emailData.applicantEmail,
                    templateType,
                    data: {
                        ...emailData,
                        resumeAnalysis: templateType === 'interview_invitation' ? resumeAnalysis : undefined,
                    },
                }),
            });

            const data = await response.json();

            if (data.success) {
                setResult({ success: true, message: 'Email sent successfully!' });
                // Reset form after successful send
                setEmailData({ ...emailData, customMessage: '' });

                setTimeout(() => {
                    router.back();
                }, 0.5 * 1000);
            } else {
                setResult({ success: false, message: data.error || 'Failed to send email' });
            }
        } catch (error) {
            setResult({ success: false, message: 'Network error occurred' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
        setEmailData({ ...emailData, [field]: event.target.value });
    };

    return (
        <Paper elevation={3} sx={{ maxWidth: 800, mx: 'auto', mt: '5%'}}>
            <Card>
                <CardContent sx={{ p: 4 }}>
                    <Button
                        onClick={()=>{router.back()}}
                        variant={'text'}
                    >
                        <Backspace sx={{ color: 'black', mr: 1 }} />
                    </Button>
                    <Box sx={{ display: 'flex', alignItems: 'center',justifyContent: 'center', mb: 3 }}>
                        <Mail sx={{ color: 'primary.main', mr: 1 }} />
                        <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                            Send Email to Applicant
                        </Typography>
                    </Box>

                    <Box component="form" noValidate>
                        <Grid container spacing={2} sx={{ mb:3 }}>
                            <Grid sx={{
                                width: "45%"
                            }}>
                                <TextField
                                    fullWidth
                                    label="Applicant Name"
                                    value={emailData.applicantName}
                                    onChange={handleInputChange('applicantName')}
                                    placeholder="John Doe"
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <VerifiedUser color="action" />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid sx={{
                                width: "50%"
                            }}>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    type="email"
                                    value={emailData.applicantEmail}
                                    onChange={handleInputChange('applicantEmail')}
                                    placeholder="john@example.com"
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Mail color="action" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                        </Grid>

                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            <Grid sx={{
                                width: "45%"
                            }}>
                                <TextField
                                    fullWidth
                                    label="Company Name"
                                    value={emailData.company}
                                    onChange={handleInputChange('company')}
                                    placeholder="Tech Corp Inc."
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <LocationCity color="action" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid sx={{
                                width: "50%"
                            }}>
                                <TextField
                                    fullWidth
                                    label="Position"
                                    value={emailData.position}
                                    onChange={handleInputChange('position')}
                                    placeholder="Software Developer"
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Man3 color="action" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                        </Grid>

                        <FormControl fullWidth sx={{ mb: 3 }}>
                            <InputLabel>Email Template</InputLabel>
                            <Select
                                value={templateType}
                                label="Email Template"
                                onChange={(e) => setTemplateType(e.target.value)}
                            >
                                <MenuItem value="interview_invitation">Interview Invitation</MenuItem>
                                <MenuItem value="follow_up">Follow-up</MenuItem>
                                <MenuItem value="rejection">Polite Rejection</MenuItem>
                                <MenuItem value="custom">Custom Message</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            fullWidth
                            label="Custom Message (Optional)"
                            multiline
                            rows={4}
                            value={emailData.customMessage}
                            onChange={handleInputChange('customMessage')}
                            placeholder="Add any additional message or specific details..."
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                            <Message color="action" />
                                        </InputAdornment>
                                    ),
                                }
                            }}
                            variant="outlined"
                            sx={{ mb: 3 }}
                        />

                        {result && (
                            <Alert
                                severity={result.success ? 'success' : 'error'}
                                sx={{ mb: 3 }}
                            >
                                {result.message}
                            </Alert>
                        )}

                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handleSendEmail}
                            disabled={isLoading || !emailData.applicantEmail || !emailData.applicantName}
                            startIcon={
                                isLoading ? (
                                    <Image src="/svg-spinners--blocks-shuffle-3.svg" alt="loader" width={20} height={20}/>
                                ) : (
                                    <Send />
                                )
                            }
                            sx={{
                                py: 1.5,
                                fontSize: '1rem',
                                fontWeight: 600,
                                textTransform: 'none',
                            }}
                        >
                            {isLoading ? 'Sending...' : 'Send Email'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Paper>
    );
}


function EmailSenderLoading() {
    return (
        <Paper elevation={3} sx={{ maxWidth: 800, mx: 'auto', mt: '5%'}}>
            <Card>
                <CardContent sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <CircularProgress />
                </CardContent>
            </Card>
        </Paper>
    );
}


export default function Page() {
    return (
        <Suspense fallback={<EmailSenderLoading />}>
            <EmailSenderContent />
        </Suspense>
    );
}