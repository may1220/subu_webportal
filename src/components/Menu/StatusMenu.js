import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useConfirmDialog } from '../../providers';
import { useEcommerceOrder, useUser } from '../../features';


const color = {
    submitted: {
          text: '#FFFFFF',
          background: '#666666'
    },
    confirm: {
          text: '#FFFFFF',
          background: '#579EF3'
    },
    readyToDeliver: {
          text: '#FFFFFF',
          background: '#603D86'
    },
    delivering: {
          text: '#FFFFFF',
          background: '#F4CC64'
    },
    complete: {
          text: '#FFFFFF',
          background: '#74B569'
    },
    cancel: {
          text: '#FFFFFF',
          background: '#FF7B7B'
    },
}



const StatusMenu = (props) => {
    const { hasPermission } = useUser();
    const order_id = props.orderId;
    const { ConfirmDialog, showConfirmDialog } = useConfirmDialog();
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const {
        confirmEcommerceOrder,
        cancelEcommerceOrder,
        submitEcommerceOrder,
        readyToDeliverEcommerceOrder,
        deliveringEcommerceOrder,
        completeEcommerceOrder,
    } = useEcommerceOrder();

    const handleAction = async (action, message, orderId) => {
        showConfirmDialog({
            type: 'success',
            title: message,
            description: `Are you sure to ${message.toLowerCase()} this order`,
            handleConfirm: async () => {
                await action(orderId);
                props.actionSuccess();
            }
        });
    };

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const renderStatusActions = (status) => {
        switch (status) {
            case 'submitted':
                return (
                    <>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', pl: 5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Information Checked{"->"}</Typography>
                                <Button color="info" onClick={() => handleAction(confirmEcommerceOrder, 'Confirm Order', order_id)} disabled={props.fees === null ? true : false}>Confirm</Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Wont do{"->"}</Typography>
                                <Button color="error" onClick={() => handleAction(cancelEcommerceOrder, 'Cancel Order', order_id)}>Cancel</Button>
                            </Box>
                        </Box>
                    </>
                );
            case 'confirm':
                return (
                    <>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', pl: 5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Update Order{"->"}</Typography>
                                <Button color="inherit" onClick={() => handleAction(submitEcommerceOrder, 'Submit Order', order_id)}>Submitted</Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Payment Received{"->"}</Typography>
                                <Button color="info" onClick={() => handleAction(readyToDeliverEcommerceOrder, 'Ready To Deliver Order', order_id)} disabled={props.fees === null ? true : false}>Ready To Deliver</Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Wont do{"->"}</Typography>
                                <Button color="error" onClick={() => handleAction(cancelEcommerceOrder, 'Cancel Order', order_id)}>Cancel</Button>
                            </Box>
                        </Box>
                    </>
                );
            case 'readyToDeliver':
                return (
                    <>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', pl: 5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Delivery Started{"->"}</Typography>
                                <Button color="primary" onClick={() => handleAction(deliveringEcommerceOrder, 'Delivering Order', order_id)}>Delivering</Button>
                            </Box>
                        </Box>
                    </>
                );
            case 'delivering':
                return (
                    <>
                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-start', pl: 5 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                                <Typography variant={'h6'} color={'text.primary'}>Delivered{"->"}</Typography>
                                <Button color="success" onClick={() => handleAction(completeEcommerceOrder, 'Complete Order', order_id)}>Complete</Button>
                            </Box>
                        </Box>
                    </>
                );
            default:
                return null;
        }
    };


    return (
        <>
            <ConfirmDialog />
            <React.Fragment>
                <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center', background: color[props.status]?.background, color: color[props.status]?.text, borderRadius: '20px', p: '0 20px 0 20px', justifyContent: 'center', height: '30px' }}>
                    <Tooltip title="Order Status">
                        <IconButton
                            onClick={handleClick}
                            size="small"
                            aria-controls={open ? 'account-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                            disabled={props.status === 'cancel' || props.status === 'complete' || !hasPermission('updateEcommerceOrderatSubmittedStage') }
                        >
                            <Typography variant={'h6'} color={color[props.status]?.text}>{props?.status?.toUpperCase()}</Typography>
                            <ArrowDropDownIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
                <Menu
                    anchorEl={anchorEl}
                    id="lock-menu"
                    open={open}
                    onClose={handleClose}
                    PaperProps={{
                        elevation: 0,
                        sx: {
                            overflow: 'visible',
                            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                            mt: 1.5,
                            '& .MuiAvatar-root': {
                                width: 50,
                                height: 50,
                                ml: -0.5,
                                mr: 1,
                            },
                            '&:before': {
                                content: '""',
                                display: 'block',
                                position: 'absolute',
                                top: 0,
                                right: 14,
                                width: 10,
                                height: 10,
                                bgcolor: 'background.paper',
                                transform: 'translateY(-50%) rotate(45deg)',
                                zIndex: 0,
                            },
                            width: '300px',
                            maxHeight: '500px',
                        },
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                    {renderStatusActions(props.status)}
                </Menu>
            </React.Fragment>
        </>
    );
};

export default StatusMenu;