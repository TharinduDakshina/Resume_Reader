"use client"

import type React from "react"
import {useState, useRef} from "react"
import {Box, TextField, Paper, Typography, Container, IconButton, Button} from "@mui/material"
import {Upload, Send, Mail} from '@mui/icons-material'
import {ChatResponse, Message, MessageResponse} from "../types/pageTypes";
import {useRouter} from "next/navigation";
import {EmailSenderProps} from "../types/email";
import LoadingPage from "./components/commonLoading/commonLoading";

export default function CVUploadPage() {
    const [messages, setMessages] = useState<Message[]>([])
    const [inputMessage, setInputMessage] = useState("")
    const [dragActive, setDragActive] = useState(false)
    const [isResumeUploaded, setIsResumeUploaded] = useState(false)
    const [file, setFile] = useState<File>()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [sessionId, setSessionId] = useState<string>("");
    const [placeholder, setPlaceholder] = useState<string>("Type your message...");
    const router = useRouter();
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true)
        } else if (e.type === "dragleave") {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        const files = e.dataTransfer.files
        if (files && files[0]) {
            handleFile(files[0])
        }
    }

    const handleFile = (file: File) => {
        if (file.type === "application/pdf") {
            console.log("PDF file uploaded:", file.name)
            setIsResumeUploaded(true)
            setFile(file)
            // Handle file upload logic here
        } else {
            alert("Please upload a PDF file only")
        }
    }

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files[0]) {
            handleFile(files[0])
        }
    }

    const handleSendResume = async () => {
        if (file) {

            await readResume(file)

        } else {
            console.log("File not found")
        }
    }

    const handleSendMessage = async () => {

        if (!inputMessage.trim()) return;
        const newMessage: Message = {
            id: messages.length + 1, text: inputMessage, isUser: true,
        }
        setMessages(prev => [...prev, newMessage])
        setInputMessage("")
        setPlaceholder("thinking...")
        try {
            const response = await fetch('/api/chat/message', {
                method: 'POST', headers: {
                    'Content-Type': 'application/json',
                }, body: JSON.stringify({
                    sessionId: sessionId, message: inputMessage
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }
            const data: MessageResponse = await response.json();

            const messageList: string[] = data.response.split("*   **").filter(section => section.trim() !== '');

            messageList.map((data, index) => {
                if (messageList.length > 1) {
                    if (index > 0) {
                        const responseMessage: Message = {
                            id: messages.length + 1, text: data, isUser: false,
                        }
                        setMessages(prev => [...prev, responseMessage]);
                    }
                } else {
                    const responseMessage: Message = {
                        id: messages.length + 1, text: data, isUser: false,
                    }
                    setMessages(prev => [...prev, responseMessage]);
                }

            })

            setPlaceholder("Type your message...")

        } catch (e) {
            console.log(e)
            const responseMessage: Message = {
                id: messages.length + 1, text: 'Failed to get response. Please try again.', isUser: false,
            }

            setMessages(prev => [...prev, responseMessage]);
            setPlaceholder("Type your message...")
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSendMessage()
        }
    }

    const readResume = async (file: File) => {
        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append("resume", file)

            const response = await fetch("/api/chat/initialize", {
                method: "POST", body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to initialize chat');
            }

            const data: ChatResponse = await response.json();
            setSessionId(data.sessionId);
            const newMessage: Message = {
                id: 0, text: "Resume uploaded successfully! You can now ask questions about your CV.", isUser: false,
            }
            setMessages([...messages, newMessage])
            setIsLoading(false);
        } catch (error) {
            const newMessage: Message = {
                id: 0, text: "Failed to upload resume. Please try again.", isUser: false,
            }
            setMessages([...messages, newMessage])
            setIsLoading(false);
        }
    }

    const handleSendMail = async () => {
        const getEmailPrompt = `
                Extract the applicant's information and return it ONLY in the following format:
                Name = <applicant's name>
                ,Email = <applicant's email>
                Do not include any other text or explanation.
               `;


        if (sessionId === "") {
            const responseMessage: Message = {
                id: 0, text: 'First you should upload applicant resume.', isUser: false,
            }
            setMessages(prev => [...prev, responseMessage]);
            return;

        }

        try {
            setIsLoading(true);
            const response = await fetch('/api/chat/message', {
                method: 'POST', headers: {
                    'Content-Type': 'application/json',
                }, body: JSON.stringify({
                    sessionId: sessionId, message: getEmailPrompt
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get email for resume.');
            }
            const data: MessageResponse = await response.json();

            console.log(data.response)

            const parts = data.response.split(",");
            const detailsList: string[] = parts.map(part => part.split('=')[1].trim());


            const applicantInfo: EmailSenderProps["applicantInfo"] = {
                name: detailsList[0], email: detailsList[1],
            };
            setIsLoading(false);
            // Navigate to EmailSender
           router.push(`/components/EmailSender?name=${applicantInfo.name}&email=${applicantInfo.email}`);


        } catch (e) {
            const responseMessage: Message = {
                id: 0, text: 'Email send process is failed.', isUser: false,
            }
            setMessages(prev => [...prev, responseMessage]);
            setIsLoading(false);
        }
    }

    return (
        <Box
            sx={{
                minHeight: "100vh", backgroundColor: "#f3eeee", padding: 4,
            }}
        >
            <Box textAlign="center" mb={8}>
                <Typography
                    variant="h4"
                    fontWeight="bold"
                    color="text.primary"
                    gutterBottom
                >
                    Resume Chat Assistant
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Upload your PDF resume and ask questions about your CV
                </Typography>
            </Box>

        <Container maxWidth="lg">

            {/* Main Content Area */}
            <Paper
                sx={{
                    backgroundColor: "#E5E7EB", padding: 4, borderRadius: 2,
                }}
            >
                {/* Upload Area */}
                <Paper
                    sx={{
                        border: "2px dashed #3B82F6",
                        backgroundColor: dragActive ? "#DBEAFE" : "#EFF6FF",
                        padding: 6,
                        textAlign: "center",
                        borderRadius: 2,
                        marginBottom: 4,
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                    }}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Box
                        sx={{
                            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                        }}
                    >
                        <Upload sx={{fontSize: 32, color: "#2563EB"}}/>
                        <Typography
                            variant="h6"
                            sx={{
                                color: "#2563EB", fontWeight: 500,
                            }}
                        >
                            Drag and drop or click here to upload CV
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: "#2563EB",
                            }}
                        >
                            Accepted file types: PDF
                        </Typography>

                        {isResumeUploaded && (<Typography
                            variant="body2"
                            sx={{
                                color: "#2563EB",
                            }}
                        >
                            {file?.name}
                        </Typography>)}

                    </Box>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf"
                        onChange={handleFileInput}
                        style={{display: "none"}}
                    />
                </Paper>

                <Box sx={{
                    width: "100%",
                    height: "10vh",
                    marginBottom: "2%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",

                }}>
                    <Button variant="outlined" endIcon={<Send/>} onClick={handleSendResume}>
                        Send
                    </Button>
                </Box>

                {/* Chat Interface */}
                <Paper
                    sx={{
                        backgroundColor: "#FFFFFF", padding: 3, borderRadius: 4,
                    }}
                >
                    {/* Messages */}
                    <Box sx={{marginBottom: 3}}>
                        {messages.map((message, index) => (<Box
                            key={index}
                            sx={{
                                display: "flex",
                                justifyContent: message.isUser ? "flex-end" : "flex-start",
                                marginBottom: 2,
                            }}
                        >
                            <Paper
                                sx={{
                                    backgroundColor: "#D1D5DB",
                                    color: "#374151",
                                    padding: "8px 16px",
                                    borderRadius: "20px",
                                    maxWidth: "300px",
                                }}
                            >
                                <Typography variant="body2">{message.text}</Typography>
                            </Paper>
                        </Box>))}
                    </Box>

                    {/* Input Area */}
                    <Box
                        sx={{
                            display: "flex", alignItems: "center", gap: 1,
                        }}
                    >
                        <TextField
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder={placeholder}
                            variant="outlined"
                            size="small"
                            sx={{
                                flexGrow: 1, "& .MuiOutlinedInput-root": {
                                    borderRadius: "20px", backgroundColor: "#F3F4F6", "& fieldset": {
                                        border: "none",
                                    },
                                },
                            }}
                        />
                        <IconButton
                            onClick={handleSendMessage}
                            sx={{
                                backgroundColor: "#D1D5DB", color: "#374151", "&:hover": {
                                    backgroundColor: "#9CA3AF",
                                },
                            }}
                        >
                            <Send sx={{fontSize: 16}}/>
                        </IconButton>

                        <IconButton
                            onClick={handleSendMail}
                            sx={{
                                backgroundColor: "#D1D5DB", color: "#374151", "&:hover": {
                                    backgroundColor: "#9CA3AF",
                                },
                            }}
                        >
                            <Mail sx={{fontSize: 16}}/>
                        </IconButton>
                    </Box>
                </Paper>
            </Paper>
        </Container>
            {isLoading && (
                <Box
                    sx={{
                        position: "fixed",
                        inset: 0,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        width: "100%",
                        height: "100vh",
                        zIndex: 1300,
                        backgroundColor: "rgba(213, 212, 212, 0.86)",
                    }}
                >
                    <LoadingPage
                        isLoading={isLoading}
                    />
                </Box>
            )}
    </Box>
    );
}
