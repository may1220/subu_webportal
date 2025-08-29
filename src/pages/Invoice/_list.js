import React from 'react';
import { Box } from '@mui/system'
// LOCAL
import { BasicTable, Dropdown, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, StatusChip, TYDateRangePicker, StyledIconButton, LoadingButton } from '../../components';
import { useInvoice, useMetaData, useUser } from '../../features';
import dayjs from 'dayjs';

import { useNavigate } from 'react-router-dom';
import { formatVal } from '../../utils/string';
import DeleteIcon from "@mui/icons-material/Delete";
import { useConfirmDialog, useNoti } from '../../providers';

const InvoiceListView = () => {
  const { hasPermission } = useUser();
  const [refreshFlag, setRefreshFlag] = React.useState(false);
  const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();

  const {
    fetchInvoiceList,
    deleteInvoice,
    changeSearchTerm,
    changeStartDate,
    changeEndDate,
    changeOfficeFilter,
    changeCurrentPage,
    changeRowsPerPage,
    changeStatusFilter,
    exportInvoiceData,

    invoices,
    isLoading,
    isError,
    searchTerm,
    officeFilter,
    statusFilter,
    startDate,
    endDate,
    apiAction,

    errorMessage,
    rowsPerPage,
    currentPage,
    totalRows
  } = useInvoice();

  const navigate = useNavigate();

  const { officeMeta } = useMetaData();

  const { showNoti } = useNoti();

  function handleOnRowClick(data) {
    if (!hasPermission('viewInvoiceDetail')) return;

    navigate(data._id, { state: { name: data.invoice_id } })
  }


  function handleOnChange(x) {
    // 2023-04-20 format 
    if (x) {
      changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
      changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
    } else {
      changeStartDate(null)
      changeEndDate(null)
    }
  }

  const columns = [
    { id: 'invoice_id', label: 'Invoice ID', minWidth: 100 },
    { id: 'shop_name', label: 'Shop Name', minWidth: 100 },
    { id: 'shop_phone', label: 'Phone Number', minWidth: 100 },
    { id: 'cash_down_amount', label: 'Cash Amount', minWidth: 100 },
    { id: 'total_amount', label: 'Total Amount', minWidth: 100 },
    { id: 'status_chip', label: 'Status', minWidth: 100 },
    { id: 'settled_date', label: 'Date & Time', minWidth: 100 },
    { id: 'connected_office', label: 'Connected Office', minWidth: 100 },
    { id: 'actions', label: 'Actions', minWidth: 100 }
  ];

  const createData = (data = []) => {
    return data.map(item => {
      return {
        ...item,
        settled_amount: formatVal(item.settled_amount, 'number'),
        shop_mm_name: item.shop?.mm_name ?? "-",
        shop_phone_number: item.shop?.username ?? "-",
        office_mm_name: item.office?.mm_name ?? "-",
        settled_date: item.created_at ? formatVal(item.created_at, 'date') : '-',
        status_chip: <StatusChip type={`${item.status == 'draft' ? 'draft' : item.status == 'unsettle' ? 'info' : 'success'}`} text={item.status} />,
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

  function handleOnError() {
    setRefreshFlag(!refreshFlag);
  }

  const handleOfficeSelected = (office_name) => {
    const office = officeMeta.filter(val => val.label == office_name)[0] ?? null;
    changeOfficeFilter(office ? office?.id : '');
  }

  React.useEffect(() => {
    fetchInvoiceList();
  }, [currentPage, rowsPerPage, searchTerm, officeFilter, startDate, endDate, refreshFlag, statusFilter]);


  const onExport = async () => {
    try {
      if(!hasPermission('exportCSV')) return; 
      await exportInvoiceData(officeFilter, statusFilter, startDate, endDate);
    } catch (err) {
      showNoti('Error occurred while exporting data', 'error')
    }
  }

  return (
    hasPermission('viewInvoiceList') &&
    <>
    <ConfirmDialog />
    <SessionBox>
      <SessionBoxHeader>
        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
          <SearchBox
            placeholder='Search by InvoiceId, Shop name or phone no'
            changedSearchTerm={changeSearchTerm}
            sx={{ width: 300 }} />
          <Dropdown
            dataSource={officeMeta.map(office => office.label)}
            placeholder="Filter By Connected Office"
            selectedOption={handleOfficeSelected}
            sx={{ minWidth: '250px' }}
          />
          <Dropdown
              placeholder="Filter By Status"
              selectedOption={(status) => changeStatusFilter(status?.label || '')}
              dataSource={[{ label: 'draft' }, { label: 'unsettle' }, { label: 'settled' }]}
              sx={{ minWidth: '200px' }}
          />
          <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
        </Box>
        {
          hasPermission('exportCSV') &&
            <LoadingButton
                isLoading={apiAction.isLoading}
                label="Export"
                onClick={() => onExport()}
                loadingIconSize={20}
                disabled={!officeFilter && !statusFilter && !startDate}
            />
        }
      </SessionBoxHeader>

      <SessionBoxContent>
        {/* TABLE */}
        <BasicTable
          isError={isError}
          isLoading={isLoading}
          errorMsg={errorMessage}
          onError={() => handleOnError()}
          columnsConfig={columns}
          rowData={createData(invoices.invoice_list)}
          rowsPerPage={rowsPerPage}
          page={currentPage}
          totalRow={totalRows}
          handleChangePage={changeCurrentPage}
          handleChangeRowsPerPage={changeRowsPerPage}
          handleOnRowClick={handleOnRowClick}
        />
      </SessionBoxContent>

    </SessionBox>
    </>
  )
}

export default InvoiceListView;
