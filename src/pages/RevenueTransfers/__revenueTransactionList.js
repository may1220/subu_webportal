import React from "react";
import { BasicTable, StyledDialogHeader, StyledIconButton } from "../../components";
import { useRevenueTransfers } from "../../features";
import { Dialog, DialogContent, Typography } from "@mui/material";
import { formatVal } from "../../utils/string";
import { Close } from "@mui/icons-material";

const columns = [
    { id: 'created_at', label: 'Date', minWidth: 100 },
    { id: 'description', label: 'Description', minWidth: 200 },
    { id: 'amount', label: 'Amount', minWidth: 100 }
];

const handleCreditDebit = (credit, debit) => {
    return (
        <Typography sx={{color : credit === 0 ? 'red' : 'green', p: 0}}>{credit === 0 ? formatVal(debit, 'number') : formatVal(credit, 'number')}</Typography>
    )
}

const createData = (transaction_list = []) => {
    return transaction_list.map(item => ({
        created_at: formatVal(item.created_at, 'date'),
        amount: handleCreditDebit(item.credit, item.debit),
        description: item.description,
    }));
}

const RevenueTransactionList = (props) => {

    const { revenue_transfers_id } = props;
    const { 
        getRevenueTransferHistory,
        changeCurrentPage,
        changeRowsPerPage,
        errorMsg, 
        isLoading, 
        isError,
        currentPage,
        rowsPerPage,
        totalRows
    } = useRevenueTransfers(); 
    const [ transactionHistory, setTransactionHistory ] = React.useState([]);

    React.useEffect(() => {
        getRevenueTransferHistory(revenue_transfers_id).then((data) => {
            setTransactionHistory(data)
        });
    }, [revenue_transfers_id, currentPage, rowsPerPage]);

    React.useEffect(() => {
        changeCurrentPage(0);
    }, []);

    return (
        <Dialog fullWidth maxWidth="md" open={props.isOpen}>
            <StyledDialogHeader title="Transaction History">
                <StyledIconButton label="Close" onClick={props.handleClose}>
                    <Close/>
                </StyledIconButton>
            </StyledDialogHeader>
            <DialogContent sx={{ overflow: 'auto' }}>
                {/* Table */}
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMsg}
                    onError={() => console.log('to handle the error')}
                    columnsConfig={columns}
                    rowData={createData(transactionHistory)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={() => { }}
                />
            </DialogContent>
        </Dialog>
    );
}

export default RevenueTransactionList;