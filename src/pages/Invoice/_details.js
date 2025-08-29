import React, { useEffect, useState } from 'react';
import { useInvoice, useThemeSetting } from '../../features';
import { useParams } from 'react-router-dom';
import { BasicTable, ReadOnlyTextBox, SessionBox, SessionBoxContent, StatusChip, StyledIconButton } from '../../components';
import { Box, Divider, TextField, Typography } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import InvoiceDetailPrintPreview from './_invoiceDetailPrintPreview';



const columns = [
    { id: 'productName', label: 'Product Name', minWidth: 100 },
    { id: 'categoryMMName', label: 'Category', minWidth: 100 },
    { id: 'unitPrice', label: 'Unit Price', minWidth: 100 },
    { id: 'unit', label: 'Unit', minWidth: 100 },
    { id: 'qty', label: 'QTY', minWidth: 100 },
    { id: 'totalPrice', label: 'Amount', minWidth: 100 },
];

const createData = (data = []) => {
    return data.map(item => {
        return {
            ...item,
        }
    })
}

/**
 * 
 * @param {Boolean} isOpen true to open dialog false to close dialog
 * @param {Event} handleClose event
 * @returns DialogBox
 */
const InvoiceDetail = () => {
    const { invoice_id } = useParams()
    const { getInvoiceDetails } = useInvoice();
    const { mode } = useThemeSetting();

    const [invoice, setInvoice] = useState(null);
    const [printDialog, setPrintDialog] = useState({isOpen: false, data: null});
    const [description, setDescription] = useState('');
    
    const openPrintDialog = (data) => {
        setPrintDialog(() => ({ isOpen : true, data: {...data, invoice_id} }))
    }

    const closePrintDialog = () => {
        setPrintDialog(() => ({isOpen: false}))
    }

    useEffect(() => {
        getInvoiceDetails(invoice_id).then((data) => {
            setInvoice(data)
        });
    }, [invoice_id]);

    useEffect(() => {
        setDescription(invoice?.description)
    },[])

    const actualPay = invoice?.total_amount - invoice?.discount_amount;

    return (
        invoice &&
        <>
            
            <InvoiceDetailPrintPreview isOpen={printDialog.isOpen} invoice_id={invoice_id} data={invoice} handleClose={closePrintDialog} description={description}/>

            <SessionBox  >
                <SessionBoxContent >
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{display: 'flex', flexDirection: 'column', alignItems: "start"}}>
                            <Box sx={{ gap: '10px', alignItems: 'center' }}>
                                <Typography variant="h2">INVOICE</Typography>
                                <Typography variant="h6"># {invoice?.invoice_id}</Typography>
                            </Box>
                        </Box>
                        <Box sx={{display: 'flex', gap: '10px', alignItems: 'center', flexDirection: 'row'}}>
                            <StyledIconButton variant="contained" color="primary" onClick={() => openPrintDialog(invoice)} label="Print">
                                <PrintIcon sx={{ fontSize: "20px" }} />
                            </StyledIconButton>
                            <StatusChip type={`${invoice?.status == 'draft' ? 'draft' : invoice?.status == 'unsettle' ? 'info' : 'success'}`} text={invoice?.status} />
                        </Box>

                    </Box>

                    {/* invoice info section */}
                    <Box sx={{
                        width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center',
                        p: '28px', columnGap: '28px', rowGap: '28px',
                        borderRadius: '6px', border: '1px solid rgba(0, 0, 0, 0.12)', mt: 10
                    }}>
                        <ReadOnlyTextBox label='Member ID' value={invoice?.member?.member_id} />
                        <ReadOnlyTextBox label='Member Name' value={invoice?.member?.mm_name} />

                        <ReadOnlyTextBox label='Committee' value={invoice?.committee_mm_village_name ?? '-'} />
                        <ReadOnlyTextBox label='Invoice Date' value={invoice?.created_at} valueType={'date'} />
                        <ReadOnlyTextBox label='Shop name' value={invoice?.shop_name} />
                        <ReadOnlyTextBox label='Shop phone' value={invoice?.shop_phone} />
                        <ReadOnlyTextBox label='Created By' value={'-'} />
                        <ReadOnlyTextBox label='Created On' value={invoice?.created_at} valueType={'date'} />
                    </Box>

                    {/* product list section */}
                    <Box sx={{ width: '100%'}}>
                        <Box style={{display: 'flex',flexDirection: 'row', justifyContent: 'space-between', width: '100%'}}>
                            <Typography variant="h5">Invoice Items</Typography>
                            <Typography variant="h6">Currency:MMK</Typography>
                        </Box>
                        {
                            invoice?.product_list_data && (
                                <BasicTable
                                    isLoading={false}
                                    isError={false}
                                    errorMsg={''}
                                    onError={() => console.log('to handle the error')}
                                    columnsConfig={columns}
                                    rowData={createData(invoice?.product_list_data)}
                                    noPagination
                                    handleOnRowClick={() => { }}
                                />
                            )
                        }
                    </Box>


                    {/* description and total amount section */}
                    <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <Box style={{ width: '70%' }}>
                            <TextField
                                placeholder={invoice?.description}
                                multiline
                                rows={10}
                                variant="outlined"
                                fullWidth
                                value={description}
                                onChange={(e) => setDescription(invoice?.description || e.target.value)}
                                readOnly={true}
                            />
                        </Box>
                        <Box style={{ width: '30%', flexDirection: 'column', display: 'flex', justifyContent: 'center', background: mode === 'dark' ? '#2c313a' : '#F7F7F8', margin: '10px', borderRadius: '5px', padding: '10px' }}>
                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h5">Subtotal</Typography>
                                <Typography variant="h5">{invoice?.total_amount}</Typography>
                            </Box>
                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h5">Discount</Typography>
                                <Typography variant="h5">{invoice?.discount_amount}</Typography>
                            </Box>
                            <Divider />
                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h4">Total</Typography>
                                <Typography variant="h4">{actualPay}</Typography>
                            </Box>
                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h6">Credit (MMK)</Typography>
                                <Typography variant="h6">{invoice?.point_pay_amount}</Typography>
                            </Box>
                            <Box style={{ flexDirection: 'row', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h6">Cash Down (MMK)</Typography>
                                <Typography variant="h6">{invoice?.cash_down_amount}</Typography>
                            </Box>
                        </Box>
                    </Box>
                </SessionBoxContent>
            </SessionBox>
        </>
    )
};
export default InvoiceDetail;
