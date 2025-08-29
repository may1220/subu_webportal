import { Box } from "@mui/system";
import React from "react";
import { LoadingButton, ReadOnlyTextBox, SessionBox, StyledIconButton, BasicTable, StatusChip } from "../../components";
import { TextField, Typography, InputAdornment, Divider} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { useState } from "react";
import { useInvoice, useSettlement, useUser } from "../../features";
import FileUploadIcon from '@mui/icons-material/FileUpload';
import AddIcon from '@mui/icons-material/Add';
import FileUploader from "../../components/Inputs/FileUploader";
import HtmlTooltip from "../../components/Box/HtmlTooltip";
import DownloadIcon from '@mui/icons-material/Download';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { formatVal } from "../../utils/string";
import CreateInvoiceDialog from "./_createInvoice";
import PercentIcon from '@mui/icons-material/Percent';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import DeleteIcon from "@mui/icons-material/Delete";
import { useConfirmDialog, useNoti } from '../../providers';
import ImageCarouel from "./_imageCarousel";

const columns = [
    { id: 'invoice_id', label: 'Invoice ID', minWidth: 100 },
    { id: 'member_id', label: 'Member ID', minWidth: 100 },
    { id: 'member_name', label: 'Member Name', minWidth: 100 },
    { id: 'point_pay_amount', label: 'Credit Point Amount', minWidth: 100 },
    { id: 'cash_down_amount', label: 'Cash Down Amount', minWidth: 100 },
    { id: 'total_amount', label: 'Total Sale Amount', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 100 },
    { id: 'created_at', label: 'Created Date', minWidth: 100 },
    { id: 'actions', label: 'Actions', minWidth: 100 }

];

const fileUploadColumns = [
    'memberId',
    'productCode',
    'unitPrice',
    'qty',
    'discount'
]

/**
 * ## Settlement Detail
 * @param {String} loanId 
 * @returns 
 */
const SettlementDetail = () => {

    const navigate = useNavigate();
    const { hasPermission } = useUser();
    const { settlement_id } = useParams();
    const { committee_id } = useParams();
    const {
        createMultipleInvoices,
        fetchInvoiceListBySettlementId,
        deleteInvoice,
        changeCurrentPage,
        changeRowsPerPage,
        invoices,
        rowsPerPage,
        currentPage,
        totalRows,
    } = useInvoice();

    const { showNoti } = useNoti();

    
    const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false });
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
    const [settlement, setSettlement] = useState(null);
    const [refreshFlag, setRefreshFlag] = useState(false);
    const [actualPayment, setActualPayment] = useState(0);
    const [percentValue, setPercentValue] = useState(0);
    const [mmkValue, setMmkValue] = useState(0);
    const { getSettlementDetails, isLoading, isError, errorMessage, completeSettlement } = useSettlement();

    const [uploadDialog, setUploadDialog] = useState({
        isOpen: false,
        isSuccess: false,
        isError: false,
        errorMessage: ''
    });

    const confirmDeleteInvoice = (val) => {
        showConfirmDialog({
            type: 'warning',
            title: 'Delete Invoice?',
            description: `Do you want to delete this invoiceId - ${val.invoice_id}?`,
            handleConfirm: () => deleteInvoice(val._id).then(() => {
                showNoti('Invoice is successfully deleted!', 'success');
                setRefreshFlag(!refreshFlag);
            })
        });
    }

    const createData = (data = []) => {
        return data?.map(item => {
            return {
                ...item,
                member_id: item?.member?.member_id,
                member_name: item?.member?.mm_name,
                point_pay_amount: formatVal(item?.point_pay_amount, 'number'),
                cash_down_amount: formatVal(item?.cash_down_amount, 'number'),
                total_amount: formatVal(item?.total_amount, 'number'),
                created_at: formatVal(item?.created_at, 'date'),
                status: <StatusChip type={`${item?.status == 'draft' ? 'draft' : item?.status == 'unsettle' ? 'info' : 'success'}`} text={item?.status} />,
                actions:
                    hasPermission('deleteInvoice') &&
                        item.status == 'draft' ? (
                        <StyledIconButton onClick={(e) => { e.stopPropagation(); confirmDeleteInvoice(item) }} label="Delete">
                            <DeleteIcon sx={{ paddig: '10px' }} />
                        </StyledIconButton>
                    ) : null,
            }
        })
    }

    function uploadInvoices(file) {
        setUploadDialog(prevState => ({ ...prevState, isSuccess: false, isError: false, errorMessage: '' }))
        createMultipleInvoices(file, settlement?.committee_id, settlement?._id, settlement?.shop_id).then(() => {
            setUploadDialog(prevState => ({ ...prevState, isSuccess: true }));
            setRefreshFlag(!refreshFlag);
        }).catch(errMsg => {
            setUploadDialog(prevState => ({
                ...prevState,
                isError: true,
                errorMessage: `<ul>${errMsg.split("\n").map(str => `<li>${str}</li>`).join('<br/>')}</ul>`
            }));
        })
    }

    useEffect(() => {
        if (settlement_id) {
            fetchInvoiceListBySettlementId(settlement_id)
        }

    }, [settlement_id, refreshFlag, currentPage, rowsPerPage,]);



    useEffect(() => {
        const controller = new AbortController();
        getSettlementDetails(settlement_id, { signal: controller.signal }).then(data => {
            setSettlement(data);
        });

        // return () => controller.abort();
        return () => {
            reset();
            controller.abort();
        }
    }, [settlement_id, refreshFlag]);

    const totalInvoices = settlement?.settled_invoices;

    // const totalAmount = invoices?.reduce((acc, invoice) => acc + invoice.total_amount, 0);

    // const cashAmount = invoices?.reduce((acc, invoice) => acc + invoice.cash_down_amount, 0);

    const pointAmount = totalInvoices?.reduce((acc, invoice) => acc + invoice.point_pay_amount, 0);

    const swapPercentToMMK = (value) => {
        setPercentValue(value);
        let discountMMK = pointAmount * (value / 100);
        setMmkValue(discountMMK);
        let discountedAmount = pointAmount - discountMMK;
        setActualPayment(discountedAmount);
    }

    const swapMmkToPercent = (value) => {
        setMmkValue(value);
        let discountPercent = (value / pointAmount) * 100;
        setPercentValue(discountPercent);
        let discountedAmount = pointAmount - value;
        setActualPayment(discountedAmount);
    }

    const reset = () => {
        setActualPayment(0);
        setMmkValue(0);
        setPercentValue(0);
    }

    useEffect(() => {
        let discountedAmount = pointAmount - mmkValue;
        setActualPayment(discountedAmount);
    }, [pointAmount, mmkValue, actualPayment])

    const confirmSettleSettlement = () => {
        showConfirmDialog({
            type: 'warning',
            title: 'Settle Settlement',
            description: `Are you sure you want to settle this settlement?`,
            handleConfirm: () => settleSettlement()
        });
    }

    const settleSettlement = () => {
        const settleData = {
            settlement_id,
            settled_amount: pointAmount,
            commission_amount: mmkValue,
            actual_sale_amount: actualPayment,
        }
        completeSettlement(settleData).then(() => {
            setRefreshFlag(!refreshFlag);
        }).catch(errMsg => {
            console.log(errMsg)
        });
    }

    return (
        <>
            <ConfirmDialog />
            <SessionBox
                isLoading={isLoading}
                isError={isError}
                errorMessage={errorMessage}
                onRetry={() => setRefreshFlag(!refreshFlag)}
            >
                {
                    settlement &&
                    <>
                        <Box sx={{ width: '100%', p: 5 }}>
                            {dialogProps.isOpen &&
                                <CreateInvoiceDialog
                                    dialogProps={dialogProps}
                                    handleClose={() => setDialogProps({ data: { committee_id: settlement?.committee_id }, isOpen: false, mode: 'view' })}
                                    onCreateSuccess={() => { setRefreshFlag(!refreshFlag) }}
                                />
                            }
                            <FileUploader
                                isOpen={uploadDialog.isOpen}
                                onClose={() => setUploadDialog(prevState => ({ ...prevState, isOpen: false, isError: false, isSuccess: false, errorMessage: '' }))}
                                maxFileSizeLimit={2}
                                accept={[".xlsx"]}
                                isError={uploadDialog.isError}
                                errorMessage={uploadDialog.errorMessage}
                                isSuccess={uploadDialog.isSuccess}
                                title="Upload Invoices"
                                onUpload={uploadInvoices}
                                helpTooltip={<>
                                    <UploadHelpTooltip />
                                    <DownloadTemplateTooltip />
                                </>}
                            />

                            <Box sx={{ width: '100%', overflow: 'none', }}>

                                {/* order title text  */}
                                <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <Typography variant="h2">{committee_id ? 'Order Detail' : 'Settlement Detail'}</Typography>
                                    <StatusChip type={`${settlement?.status == 'draft' ? 'draft' : settlement?.status == 'readytosettle' ? 'info' : 'success'}`} text={settlement?.status} />
                                </Box>

                                {/* order detail and image carousel section */}
                                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', mt: 10 }}>
                                    <Box sx={{
                                        width: committee_id ? '80%' : '100%',  display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center',
                                        p: '28px', columnGap: '28px', rowGap: '28px',
                                        borderRadius: '6px', border: '1px solid rgba(0, 0, 0, 0.12)'
                                    }}>
                                        <ReadOnlyTextBox label='ID' value={settlement?.settlement_id} />
                                        <ReadOnlyTextBox label='Shop Name' value={settlement?.shop_name} />
                                        <ReadOnlyTextBox label='Committee Name' value={settlement?.committee_name} />
                                        <ReadOnlyTextBox label='Total Sale Amount' value={settlement?.total_sale_amount} valueType={'number'} />
                                        <ReadOnlyTextBox label='Order Date' value={settlement?.order_date} />
                                        <ReadOnlyTextBox label='Created Date & Time' value={settlement?.created_at} />
                                        <ReadOnlyTextBox label='Created By' value={settlement?.created_by} />
                                        {
                                            settlement?.settled_date &&
                                            <>
                                                <ReadOnlyTextBox label='Settled Date' value={settlement?.settled_date} />
                                            </>
                                        }
                                    </Box>
                                    
                                    {/* image carousel */}
                                    { committee_id ? 
                                        <ImageCarouel 
                                            order_image={settlement?.order_image} 
                                            onActionChange={() => { setRefreshFlag(!refreshFlag) }}
                                            limit={null}
                                        />
                                        : null
                                    }
                                    
                                </Box>

                                {/* invoice list section */}
                                <Box sx={{ mt: 10, }}>
                                    {/* invoice list header text and action buttons   */}
                                    <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Typography variant="h4">Invoice List</Typography>
                                        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                            {
                                                settlement?.status == 'draft' &&
                                                <>
                                                    <LoadingButton
                                                        isLoading={false}
                                                        label="Create"
                                                        onClick={() => setUploadDialog(prevState => ({ ...prevState, isOpen: true }))}
                                                        loadingIconSize={20}
                                                        action="uploadInvoiceUnderOrder"
                                                        variant='text'
                                                    >
                                                        <FileUploadIcon sx={{ mr: 1 }} /> Upload Invoices
                                                    </LoadingButton>
                                                    <LoadingButton
                                                        isLoading={false}
                                                        label="Create"
                                                        onClick={() => setDialogProps({
                                                            data: { shop_id: settlement?.shop_id, settlement_id: settlement?._id, committee_id: settlement?.committee_id },
                                                            isOpen: true, mode: 'create'
                                                        })}
                                                        loadingIconSize={20}
                                                        action="createInvoiceUnderOrder"
                                                        variant='text'
                                                    >
                                                        <AddIcon sx={{ mr: 2 }} /> Create Invoice
                                                    </LoadingButton>
                                                </>
                                            }
                                        </Box>
                                    </Box>

                                    {/* invoice list table */}
                                    {
                                        invoices?.invoice_list &&
                                        <>
                                            <BasicTable
                                                isError={isError}
                                                isLoading={isLoading}
                                                errorMsg={errorMessage}
                                                onError={() => console.log('to handle the error')}
                                                columnsConfig={columns}
                                                rowData={createData(invoices?.invoice_list)}
                                                rowsPerPage={rowsPerPage}
                                                page={currentPage}
                                                totalRow={totalRows}
                                                handleChangePage={changeCurrentPage}
                                                handleChangeRowsPerPage={changeRowsPerPage}
                                                handleOnRowClick={(row) => navigate('invoice/' + row._id, { state: { name: row.invoice_id } })} />
                                        </>
                                    }
                                </Box>

                                {
                                    settlement.status == 'readytosettle' &&
                                    <>
                                        <Box sx={{ display: 'flex', flexDirection: "column", mt: 20, width: '100%' }}>
                                            <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                <Typography variant="h6">Amount To Settle (MMK)</Typography>
                                                <Typography variant="h5">{formatVal(pointAmount, "number")}</Typography>
                                            </Box>

                                            {
                                                hasPermission('completeSettlement') && <>
                                                    <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                        <Typography variant="h6">Purchase Discount Amount</Typography>
                                                        <PurchaseDiscountRow percentValue={percentValue} mmkValue={mmkValue} percentToMMK={(value) => swapPercentToMMK(value)} mmkToPercent={(value) => swapMmkToPercent(value)} />
                                                    </Box>

                                                    <Divider />

                                                    <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                        <Typography variant="h5">Actual Payment (MMK)</Typography>
                                                        <Typography variant="h5">{formatVal(actualPayment, "number")}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                        <Box></Box>
                                                        <LoadingButton
                                                            isLoading={false}
                                                            label="Create"
                                                            onClick={() => confirmSettleSettlement()}
                                                            loadingIconSize={20}
                                                            action="completeSettlement"
                                                        >
                                                            Settled
                                                        </LoadingButton>
                                                    </Box>
                                                </>
                                            }
                                        </Box>

                                    </>
                                }

                                {
                                    settlement.status == 'completed' &&
                                    <>
                                        <Box sx={{ display: 'flex', flexDirection: "column", mt: 20, width: '100%' }}>
                                            <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                <Typography variant="h6">Settle Amount (MMK)</Typography>
                                                <Typography variant="h5">{formatVal(settlement?.settled_amount, "number")}</Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', }}>
                                                <Typography variant="h6">Purchase Discount Amount (MMK) </Typography>
                                                <Typography variant="h5">{formatVal(settlement?.commission_amount, "number")}</Typography>
                                            </Box>

                                            <Divider />

                                            <Box sx={{ display: 'flex', flexDirection: "row", justifyContent: 'space-between', mt: 2 }}>
                                                <Typography variant="h5">Actual Payment (MMK)</Typography>
                                                <Typography variant="h5">{formatVal(settlement?.actual_sale_amount, "number")}</Typography>
                                            </Box>

                                            <Box sx={{ display: 'flex', flexDirection: "row", mt: 20 }}>
                                                <Typography variant="h6" >Settled By :</Typography>
                                                <Typography variant="h6">&nbsp; {settlement?.settled_by}</Typography>
                                            </Box>
                                        </Box>

                                    </>
                                }
                            </Box>
                        </Box>
                    </>
                }
            </SessionBox>
        </>
    )
}


const UploadHelpTooltip = () => {
    return (
        <HtmlTooltip
            title={
                <>
                    <Typography color="inherit">Accept File Formats</Typography>
                    <ul>
                        <li>xlsx</li>
                    </ul>
                    <Typography color="inherit">Required Column Names</Typography>
                    <ul>
                        {
                            fileUploadColumns.map(col => <li key={col}>{col}</li>)
                        }
                    </ul>
                    <strong>** Note:</strong><i style={{ color: '#dc3545' }}> All column names are case sensitive</i>
                </>
            }
        >
            <HelpOutlineIcon />
        </HtmlTooltip>
    )
}

const DownloadTemplateTooltip = () => {
    const { downloadOrderFileUploadTemplate } = useInvoice();
    return (
        <StyledIconButton label="Download Excel Template"
            onClick={() => downloadOrderFileUploadTemplate(fileUploadColumns)}
        >
            <DownloadIcon sx={{ color: '#007bff' }} />
        </StyledIconButton>
    )
}

export default SettlementDetail;

const PurchaseDiscountField = ({ value, endAdornment, changeUnitFunc }) => {
    const [fieldValue, setFieldValue] = useState(value ?? 0);

    const changeUnitValue = (val) => {
        setFieldValue(val)
        changeUnitFunc(val);
    };

    useEffect(() => {
        setFieldValue(isNaN(value) ? 0 : value);
        changeUnitValue(isNaN(value) ? 0 : value);
    }, [value]);

    return (
        <>
            <TextField
                sx={{
                    '& .MuiOutlinedInput-input': {
                        '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
                            '-webkit-appearance': 'none'
                        },
                    }
                }}
                size='small'
                maxWidth="100px"
                type="number"
                fullWidth
                value={fieldValue}
                onChange={(e) => changeUnitValue(e.target.value)}
                InputProps={{
                    endAdornment: <InputAdornment position="end">
                        {
                            typeof (endAdornment) === 'string' ? (
                                <Typography>{endAdornment}</Typography>
                            ) : (endAdornment)
                        }
                    </InputAdornment>,
                    autoComplete: "off"
                }}
            />
        </>
    )
}

const PurchaseDiscountRow = ({ percentValue, mmkValue, percentToMMK, mmkToPercent }) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: "row" }}>
            <PurchaseDiscountField value={percentValue} endAdornment={<PercentIcon />} changeUnitFunc={percentToMMK} />
            <Box sx={{ pt: '0px', px: '20px' }}>
                <SwapHorizIcon />
            </Box>
            <PurchaseDiscountField value={mmkValue} endAdornment={"MMK"} changeUnitFunc={mmkToPercent} />
        </Box>
    )
}


