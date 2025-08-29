import { Box } from "@mui/system";
import React, { useEffect } from "react";
import {
  BasicTable,
  Dropdown,
  SearchBox,
  StatusChip,
  TYDateRangePicker,
} from "../../components";
import { formatVal } from "../../utils/string";
import dayjs from "dayjs";
import { useCommittee, useInvoice, useShop } from "../../features";
import { useLocation, useNavigate, useParams } from "react-router-dom";

/**
 * ### Member tab content
 * @param {String} committeeId
 * @returns
 */
const InvoicesTabContent = () => {
  const { shopid } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hash = location.hash;
  const {
    fetchInvoiceList,
    changeSearchTerm,
    changeStartDate,
    changeEndDate,
    changeShopFilter,
    changeCommitteeFilter,
    changeStatusFilter,
    changeCurrentPage,
    changeRowsPerPage,

    invoices,
    isLoading,
    isError,
    searchTerm,
    shopFilter,
    committeeFilter,
    statusFilter,
    startDate,
    endDate,

    errorMessage,
    rowsPerPage,
    currentPage,
    totalRows,
  } = useInvoice();
  const { getShopDetail } = useShop();
  const { getCommitteeListByLocation } = useCommittee();

  const [committees, setCommittees] = React.useState([]);

  function handleOnChange(x) {
    // 2023-04-20 format
    if (x) {
      changeStartDate(dayjs(x[0]).format("YYYY-MM-DD"));
      changeEndDate(dayjs(x[1]).format("YYYY-MM-DD"));
    } else {
      changeStartDate(null);
      changeEndDate(null);
    }
  }

  const columns = [
    { id: "invoice_id", label: "Invoice ID", minWidth: 100 },
    { id: "shop_name", label: "Shop Name", minWidth: 100 },
    { id: "shop_phone", label: "Phone Number", minWidth: 100 },
    { id: "cash_down_amount", label: "Cash Amount", minWidth: 100 },
    { id: "total_amount", label: "Total Amount", minWidth: 100 },
    { id: "status_chip", label: "Status", minWidth: 100 },
    { id: "settled_date", label: "Date & Time", minWidth: 100 },
    { id: "connected_office", label: "Connected Office", minWidth: 100 },
  ];

  const createData = (data = []) => {
    return data.map((item) => {
      return {
        ...item,
        settled_amount: formatVal(item.settled_amount, "number"),
        shop_mm_name: item.shop?.mm_name ?? "-",
        shop_phone_number: item.shop?.username ?? "-",
        office_mm_name: item.office?.mm_name ?? "-",
        settled_date: item.created_at
          ? formatVal(item.created_at, "date")
          : "-",
        status_chip: <StatusChip type={`${item.status == 'draft' ? 'draft' : item.status == 'unsettle' ? 'info' : 'success'}`} text={item.status} />,
      };
    });
  };

  function handleOnRowClick(data) {
    navigate('invoice/' + data._id, { state: { name: data.invoice_id, hash: hash } })
  }

  useEffect(() => {
    changeShopFilter(shopid ? shopid : "");
    fetchInvoiceList();
  }, [currentPage, rowsPerPage, searchTerm, shopFilter, startDate, endDate, committeeFilter, statusFilter]);

  useEffect(() => {
    getShopDetail(shopid).then(shop => {
      getCommitteeListByLocation('', shop.township._id).then(cmts => {
        setCommittees(cmts.map(item => ({ _id: item._id, label: item.mm_committee_name })));
      })
    })
  }, []);

  return (
    invoices && (
      <Box sx={{ mt: 1 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center ",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <SearchBox
              placeholder="Search by InvoiceId, Shop name or phone no"
              changedSearchTerm={changeSearchTerm}
              sx={{ minWidth: 350, mt: 3 }}
            />

            <Dropdown
              placeholder="Filter By Committee"
              selectedOption={(committee) => changeCommitteeFilter(committee?._id || '')}
              dataSource={committees}
              sx={{ minWidth: '200px' }}
            />

            <Dropdown
              placeholder="Filter By Status"
              selectedOption={(status) => changeStatusFilter(status?.label || '')}
              dataSource={[{ label: 'unsettle' }, { label: 'settled' }]}
              sx={{ minWidth: '200px' }}
            />

            <TYDateRangePicker
              editable={false}
              placeholder="Select Date Range"
              onChange={handleOnChange}
              style={{ margin: "12px 0px" }}
            />
          </Box>
        </Box>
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
  );
};

export default InvoicesTabContent;
