import { Accordion, AccordionDetails, AccordionSummary, Button, Dialog, DialogContent, DialogTitle, Typography } from "@mui/material";
import React from "react";
import StyledIconButton from "../Buttons/StyledIconButton";
import { Close } from "@mui/icons-material";
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DoneIcon from '@mui/icons-material/CheckCircleOutline';
import DeleteIcon from '@mui/icons-material/DeleteForever';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box } from '@mui/system';
import { LoadingButton } from '../';

const color = {
    ERROR: '#dc3545',
    ERROR_BG: '#f8d7da',
    SUCCESS: '#28a745',
    SUCCESS_BG: '#d4edda'
}

const statusType = {
    NULL: null,
    ERROR: 'error',
    SUCCESS: 'success'
}

/**
 * ## FileUploader
 * @param {Object} props
 * @param {Boolean} props.isOpen
 * @param {String} props.title Title at the header
 * @param {Event} props.onClose 
 * @param {Number} props.maxFileSizeLimit Maximum file size limit in MB [default 5MB]
 * @param {Array} props.accept accept file types
 * @param {Event} props.onUpload Callback function with file props
 * @param {Boolean} props.isError
 * @param {String} props.errorMessage Detail error messages inside accordion at the bottom (include <br/> to break line)
 * @param {Boolean} props.isSuccess Callback function on uploading file success
 * @param {Object} props.helpTooltip (Optional) Tooltip under title
 * @returns 
 */
const FileUploader = (props) => {
    const fileRef = React.useRef();
    const [isFileSelected, setIsFileSelected] = React.useState(false);
    const [status, setStatus] = React.useState({ type: statusType.NULL, message: '', isLoading: false });
    const [error, setError] = React.useState({ isError: false, message: '' });

    const onFileChange = () => {
        const MAX_SIZE = (Number(props.maxFileSizeLimit) || 5) * 1024 * 1024; // 
        const isFile = fileRef.current.files[0] ? true : false;
        setIsFileSelected(isFile);
        if(isFile && fileRef.current.files[0].size > MAX_SIZE) {
            setStatus(prevState => ({ ...prevState, type: statusType.ERROR, message: `File is too large. Allowed maximum size is ${Number(props.maxFileSizeLimit) || 5}MB` }))
        }
    }

    const upload = () => {
        const file = fileRef.current.files[0];
        setStatus(prevState => ({ ...prevState, isLoading: true, message: 'Uploading...' }))
        typeof props.onUpload == 'function' && props.onUpload(file);
    }

    const reset = () => {
        fileRef.current && (fileRef.current.value = "");
        setIsFileSelected(() => false);
        setStatus(prevState => ({ ...prevState, type: statusType.NULL, message: '', isLoading: false }));
        setError(prevState => ({ ...prevState, isError: false, message: '' }));
    }

    React.useEffect(() => {
        if(props.isError || props.isSuccess) {
            setStatus(prevState => ({ ...prevState, isLoading: false, message: props.isSuccess ? 'File successfully uploaded' : 'Fail to upload file' }))
        }
    }, [props.isError, props.isSuccess]);

    React.useEffect(() => {
        if(props.errorMessage) {
            setError(prevState => ({ ...prevState, isError: true, message: props.errorMessage }));
        }
    }, [props.errorMessage]);

    return (
        <Dialog open={props.isOpen} maxWidth="md" fullWidth>

            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Typography sx={{ textTransform: 'capitalize' }} variant="h3">{ props.title }</Typography>
                    { props.helpTooltip }
                </Box>
                <StyledIconButton label="Close" onClick={ () => {reset(); props.onClose();} }>
                    <Close/>
                </StyledIconButton>
            </DialogTitle>

            <DialogContent>

                <Box onClick={() => isFileSelected ? ()=>{} : fileRef.current.click()} sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px 20px', color: (isFileSelected || props.isSuccess) ? 'black' : 'rgba(0, 0, 0, 0.4)', cursor: (isFileSelected || props.isSuccess) ? 'default' : 'pointer', border: '2px dashed #945b00', borderRadius: '5px', "&:active": { opacity: (isFileSelected || props.isSuccess) ? 1 : 0.6 } }}>
                    {
                        props.isSuccess ? 
                            <DoneIcon sx={{fontSize: '350%', color: color.SUCCESS}}/>
                        : 
                        error.isError ? 
                            <ErrorOutlineIcon sx={{fontSize: '350%', color: color.ERROR}}/>
                        : 
                            <UploadFileIcon sx={{fontSize: '300%'}}/>
                    }
                    <Typography variant="h5">
                        { isFileSelected ? fileRef.current.files[0].name : 'Click to select file' }
                    </Typography>
                    {
                        isFileSelected && !props.isSuccess && 
                        <StyledIconButton label="Clear" onClick={reset} disabled={status.isLoading}>
                            <DeleteIcon sx={{fontSize: "150%", color: color.ERROR, bgcolor: color.ERROR_BG, borderRadius: '100%', padding: '5px'}}/>
                        </StyledIconButton>
                    }
                    <input type="file" style={{display: 'none'}} accept={props.accept?.join(",")} onChange={onFileChange} ref={fileRef}/>
                </Box>
                
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', m: '20px 0'}}>
                    <Typography variant="caption" sx={{ color: (status.type == statusType.ERROR || props.isError) ? color.ERROR: color.SUCCESS }}>
                        { status.message }
                    </Typography>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                        <Button variant="outlined" onClick={() => {reset(); props.onClose();}} disabled={status.isLoading}>Close</Button>
                        <LoadingButton 
                            label="Upload"
                            isLoading={status.isLoading}
                            loadingIconSize={20}
                            disabled={ status.type == statusType.ERROR || !isFileSelected || error.isError || props.isSuccess}
                            onClick={upload}
                        />
                    </Box>
                </Box>

                {
                    error.isError && 
                    <Accordion sx={{color: color.ERROR, bgcolor: color.ERROR_BG, maxHeight: '300px', overflow: 'auto'}}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                        >
                            <Typography sx={{margin: 0, padding: 0}}>Error Detail</Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{m: 0, p: 0}}>
                            <Typography sx={{m: 0, p: 0}}><div dangerouslySetInnerHTML={{__html: props.errorMessage}}/></Typography>
                        </AccordionDetails>
                    </Accordion>
                }

            </DialogContent>

        </Dialog>
    )
}

export default FileUploader;