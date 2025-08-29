import { Button, Dialog, DialogContent, 
        // InputAdornment, TextField,
         Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Close } from '@mui/icons-material';
import { DataTable,StyledDialogAction, StyledDialogHeader, StyledIconButton, LoadingButton } from "../../components";
import { Box } from '@mui/system';
import { useRevenue, useRevenueTransfers } from "../../features";
import { formatVal } from "../../utils/string";


const columns = [
    { field: 'ref_id', headerName: 'Reference ID', sortable: false, flex: 1 },
    { field: 'document_type', headerName: 'Document Type', sortable: false, flex: 1 },
    { field: 'created_at', headerName: 'Date & Time', sortable: false, flex: 1 },
    { field: 'committee', headerName: 'Committee', sortable: false, flex: 1 },
    { field: 'source', headerName: 'Source', sortable: false, flex: 1 },
    { field: 'amount', headerName: 'Amount', sortable: false, flex: 1 },
];

const createData = (revenue) => {
    return revenue.map(revenue => ({
        id: revenue._id,
        ref_id: revenue.ref_id,
        document_type: revenue.document_type,
        created_at: formatVal(revenue.created_at, 'date'),
        source: revenue.source,
        amount: revenue.amount,
        committee: revenue.committee_name,
    }));
}

/**
 * ## Create Settlement Dialog
 * @param {Boolean} isOpen
 * @param {Event} handleClose
 * @param {Object} shop 
 * @param {Event} onCreateSuccess
 * @returns 
 */
const CreateRevenueTransfersDialog = (props) => {

    const { createNewRevenueTransfers, refreshDialogState } = useRevenueTransfers();

    const { fetchRevenueList,  revenue} = useRevenue();

    useEffect(() => {
        refreshDialogState()
        fetchRevenueList()
    }, []);


    const [selectedList, setSelectedList] = useState([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [selectedRevenueIds, setSelectedRevenueIds] = useState([]);

    const onInvoiceSelect = (revenue) => {
        const revenueIds = [];
        let totalAmount = 0;
        Object.values(revenue).forEach((revenue) => {
            revenueIds.push(revenue.id);
            totalAmount += Number(revenue['amount']);
        });
        setTotalAmount(totalAmount);
        setSelectedRevenueIds(revenueIds);
    }
    console.log(setSelectedList)

    const createRevenueTransfers = async () => {
        let revenue_ids = selectedRevenueIds ?? [];   
        let data = {
            total_amount: totalAmount,
            revenue_ids :  JSON.stringify(revenue_ids)
        };
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value)
        })
        createNewRevenueTransfers(formData).then(
            props.handleClose()
        );
    }

    return (
        // shop &&
        <Dialog open={props.isOpen} maxWidth="md" fullWidth={true}>
            <StyledDialogHeader title="Create Revenue Transfer">
                <StyledIconButton label='Close' onClick={props.handleClose}>
                    <Close />
                </StyledIconButton>
            </StyledDialogHeader>

            <DialogContent>
                <Box sx={{ height: '500px', width: '100%' }}>
                    <Typography variant="h4" sx={{ marginBottom: '20px' }}>Select Revenue</Typography>

                                <DataTable
                                    // isLoading={shopApiAction.isLoading}
                                    errMsg={"There is no revenue to transfer!"}
                                    rows={createData(revenue)}
                                    columns={columns}
                                    onSelectRows={onInvoiceSelect}
                                    selectedRows={selectedList}
                                />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
                    <Box sx={{ width: '50%', display: 'grid', gridTemplateColumns: 'auto auto', columnGap: '20px', alignItems: 'center' }}>
                        <Typography variant="h6">Total Amount (MMK)</Typography>
                        <Typography variant="h5">{formatVal(totalAmount, "number")}</Typography>
                    </Box>
                </Box>

            </DialogContent>

            <StyledDialogAction 
                // isError={settlementApiAction.isError} errMsg={settlementApiAction.errorMessage}
            >
                <Button variant='outlined' onClick={props.handleClose}>
                    Cancel
                </Button>
                <LoadingButton
                    // isLoading={settlementApiAction.isLoading}
                    onClick={createRevenueTransfers}
                    label="Submit"
                    loadingIconSize={20}
                    disabled={ revenue.length < 1 || selectedRevenueIds.length < 1 }
                />
            </StyledDialogAction>
        </Dialog>
    )
}

export default CreateRevenueTransfersDialog;


