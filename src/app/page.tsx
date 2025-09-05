"use client"

import type React from "react"
import { useState, useRef } from "react"
import {Box, TextField, Paper, Typography, Container, IconButton, Button} from "@mui/material"
import { Upload, Send } from '@mui/icons-material'

interface Message {
  id: number
  text: string
  isUser: boolean
}

export default function CVUploadPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "dsadsadsadada", isUser: false },
    { id: 2, text: "dsadsadsadada", isUser: true },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [dragActive, setDragActive] = useState(false)
  const [isResumeUploaded, setIsResumeUploaded] = useState(false)
  const [file, setFile] = useState<File>()
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const handleSendResume = () => {
      if (file) {
          console.log(file)
      }else {
          console.log("File not f")
      }
  }

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        text: inputMessage,
        isUser: true,
      }
      setMessages([...messages, newMessage])
      setInputMessage("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage()
    }
  }

  return (
      <Box
          sx={{
            minHeight: "100vh",
            backgroundColor: "#f3eeee",
            padding: 4,
          }}
      >
        <Container maxWidth="lg">

          {/* Main Content Area */}
          <Paper
              sx={{
                backgroundColor: "#E5E7EB",
                padding: 4,
                borderRadius: 2,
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
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                  }}
              >
                <Upload sx={{ fontSize: 32, color: "#2563EB" }} />
                <Typography
                    variant="h6"
                    sx={{
                      color: "#2563EB",
                      fontWeight: 500,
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

                  {isResumeUploaded && (
                      <Typography
                          variant="body2"
                          sx={{
                              color: "#2563EB",
                          }}
                      >
                          {file?.name}
                      </Typography>
                  )}

              </Box>
              <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInput}
                  style={{ display: "none" }}
              />
            </Paper>

            <Box sx={{
                width: "100%",
                height: "10vh",
                marginBottom:"2%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems:"center",

            }}>
                <Button variant="outlined" endIcon={<Send />} onClick={handleSendResume}>
                    Send
                </Button>
            </Box>

            {/* Chat Interface */}
            <Paper
                sx={{
                  backgroundColor: "#FFFFFF",
                  padding: 3,
                  borderRadius: 4,
                }}
            >
              {/* Messages */}
              <Box sx={{ marginBottom: 3 }}>
                {messages.map((message) => (
                    <Box
                        key={message.id}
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
                    </Box>
                ))}
              </Box>

              {/* Input Area */}
              <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
              >
                <TextField
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    variant="outlined"
                    size="small"
                    sx={{
                      flexGrow: 1,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "20px",
                        backgroundColor: "#F3F4F6",
                        "& fieldset": {
                          border: "none",
                        },
                      },
                    }}
                />
                <IconButton
                    onClick={handleSendMessage}
                    sx={{
                      backgroundColor: "#D1D5DB",
                      color: "#374151",
                      "&:hover": {
                        backgroundColor: "#9CA3AF",
                      },
                    }}
                >
                  <Send sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            </Paper>
          </Paper>
        </Container>
      </Box>
  )
}
