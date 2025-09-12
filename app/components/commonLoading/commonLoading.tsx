import {Box, styled, Typography} from '@mui/material'
import Image from 'next/image'

const StyleLoadingBox = styled(Box)(({theme}) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    position: 'relative',
    width: '100%',
    height: '100%',
    padding: theme.spacing(2),

    [theme.breakpoints.up('sm')]: {
        width: '80%',
    },
    [theme.breakpoints.up('md')]: {
        width: '60%', height: '182px', padding: theme.spacing(3),
    },
    [theme.breakpoints.up('lg')]: {
        width: '860px', height: '65vh',
    },
    margin: 'auto',
}))


export default function LoadingPage({
  isLoading,
  }: {
    isLoading: boolean
}) {
    return (
        <StyleLoadingBox>
            {isLoading && (
                <Box position="relative">
                    <Image src="/svg-spinners--blocks-shuffle-3.svg" alt="loader" width={40} height={40}/>
                </Box>)}
        </StyleLoadingBox>
    );
}
