import React from 'react'
import { LoadingBox, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton } from '../../../components'
import { Button, Dialog, DialogContent, Typography } from '@mui/material'
import { Close } from '@mui/icons-material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
// import VerifiedIcon from '@mui/icons-material/Verified';
import { useDashboard } from '../../../features';

const color = {
  Success: '#2AF818',
  Warning: '#ffc107',
  Error: '#dc3545'
}

const ReCalculatingLedgerBox = (props) => {
  const { isOpen } = props.dialogAction;
  const { dialogStatus, resetDialog, reCalculateLedger } = useDashboard();
  const [ currentColor, setCurrentColor ] = React.useState('');
  const [ title, setTitle ] = React.useState('');
  const [ description, setDescription ] = React.useState('');

  const handleClose = () => {
    props.handleClose();
    resetDialog();
  }
  const onRefreshWholeLedger = () => {
    reCalculateLedger().then(() => {
        handleClose();
        props.onSuccess();
      })
    .catch(err => 
        console.log(err)
    );
  } 

  const RenderIcon = () => {
    if(dialogStatus.isError){
      return (
        <ErrorOutlineIcon sx={{ fontSize: 150, padding: '20px', color: currentColor }} />
      )
    } else if(dialogStatus.isLoading) {
      return (
        <LoadingBox/>
      )
    } else {
      return (
        <WarningAmberIcon sx={{ fontSize: 150, padding: '20px', color: currentColor }} />
      )
    }
  }
  const onChangeStatus = () => {
    if(dialogStatus.isError){
      setCurrentColor(color.Error);
      setTitle('Error refreshing ledger');
      setDescription(dialogStatus.errorMessage ?? "Something went wrong while re-calculate the whole ledger")
    } else if(dialogStatus.isLoading) {
      setCurrentColor(color.Warning);
      setTitle('Re-calculating the whole ledger');
    } else {
      setCurrentColor(color.Warning);
      setTitle('Waring');
      setDescription('This may consume quite a few time because the system will re-calculate the whole ledger.')
    }
  }

  React.useEffect(() => {
    onChangeStatus()
  },[dialogStatus]);
  
  return (
    <Dialog open={isOpen} maxWidth="md" sx={{height: '60vh'}}>
      <StyledDialogHeader title={"Recalculate the whole ledger balance"}>
        <StyledIconButton label="Close" onClick={props.handleClose}>
          <Close />
        </StyledIconButton>
      </StyledDialogHeader>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* <CurrentIcon sx={{ fontSize: 150, padding: '20px', color: currentColor }} /> */}
        <RenderIcon />
        <Typography sx={{ typography: 'h1', textAlign: 'center' }}>{title}</Typography>
        <Typography sx={{ typography: 'h6', textAlign: 'center' }}>{description}</Typography>
      </DialogContent>
      <StyledDialogAction>
        <Button onClick={handleClose} variant="outlined">Cancel</Button>
        <LoadingButton                     
          isLoading={dialogStatus?.isLoading ?? false}
          label="Confirm"
          onClick={onRefreshWholeLedger}
          loadingIconSize={20}
          disabled={dialogStatus?.isLoading ?? false} />
      </StyledDialogAction>
    </Dialog>
  )
}

export default ReCalculatingLedgerBox;