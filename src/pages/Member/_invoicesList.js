import { Box } from '@mui/material'
import React, { useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useInvoice, useUser } from '../../features';
import { BasicTable, StatusChip } from '../../components';
import { formatVal } from '../../utils/string';


const columns = [
    { id: "invoice_id", label: "Invoice ID", minWidth: 100 },
    { id: "shop_name", label: "Shop Name", minWidth: 100 },
    { id: "shop_phone", label: "Shop Number", minWidth: 100 },
    { id: "cash_down_amount", label: "Cash Amount", minWidth: 100 },
    { id: "point_pay_amount", label: "Point Amount", minWidth: 100 },
    { id: "total_amount", label: "Total Amount", minWidth: 100 },
    { id: "status_chip", label: "Status", minWidth: 100 },
    { id: "settled_date", label: "Date & Time", minWidth: 100 },
    { id: "connected_office", label: "Connected Office", minWidth: 100 },
]

const createData = (data) => {
   return data?.map(item => {
      return {
        ...item,
        shop_mm_name : item.shop.mm_name ?? '-',
        shop_phone_number : item.shop.username?? '-',
        office_mm_name : item.office.mm_name ?? "-",
        settled_date: item?.created_at ? formatVal(item.created_at, 'date') : '-',
        status_chip: <StatusChip type={`${item.status == 'draft' ? 'draft' : item.status == 'unsettle' ? 'info' : 'success'}`} text={item.status} />
      }
   })
}



const InvoiceTabContent = () => {
    const {member_id} = useParams();
    const { hasPermission } = useUser();
    const navigate = useNavigate();
    const location = useLocation();
    const hash = location.hash;

    const { 
        invoices, 
        searchTerm,
        currentPage, 
        rowsPerPage, 
        isLoading,
        isError,
        errorMessage,
        totalRows,
        changeCurrentPage,
        changeRowsPerPage,
        fetchInvoiceListByMemberId 
    } = useInvoice();

    useEffect(() => {
        if(member_id){
            fetchInvoiceListByMemberId(member_id);
        }
    },[searchTerm, currentPage, rowsPerPage]);


    const handleOnRowClick = (data) => {
        if(!hasPermission('viewInvoiceDetail')) return;

        navigate('invoice/' + data._id, { state: {name: data.invoice_id, hash: hash}})
    }


  return (
    invoices && (
        <Box sx={{mt: 1}}>
            <BasicTable
                isLoading={isLoading}
                isError={isError}
                errorMsg={errorMessage}
                onError={() => console.log("to handle the error")}
                columnsConfig={columns}
                rowData={createData(invoices?.invoice_list)}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                totalRow={totalRows}
                handleChangePage={changeCurrentPage}
                handleChangeRowsPerPage={changeRowsPerPage}
                handleOnRowClick={handleOnRowClick}
            />

        </Box>
    )
  )
}

export default InvoiceTabContent