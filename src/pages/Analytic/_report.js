import React from "react";
import { useAnalyticsReport, useUser } from "../../features";
import { BasicTable, LabelPieChart, LineChart, SessionBox, SessionBoxContent, SessionBoxHeader } from "../../components";
import { toFormattedString } from "../../utils/string";
import { Box } from '@mui/system';
import { Typography, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";


const LogList = () => {
    const navigate = useNavigate();
    const { hasPermission } = useUser();
    const [refreshFlag, setRefreshFlag] = React.useState(false);
    const [activeUser, setActiveUser] = React.useState({});
    const columns = [
        { id: 'title', label: 'Title', minWidth: 100 },
        { id: 'views', label: 'Views', minWidth: 100 }
    ];
    const today = new Date();
    
    const createProductData = (data=[]) => {
        return data.topproducts.map(product => {
            const data = {
                _id: product.product_id,
                title: product.product_name,
                views: product.count
            }
            
            return data;
        });
    }

    const createArticleData = (data=[]) => {
        return data.toparticles.map(article => {
            const data = {
                _id: article._id,
                title: article.title,
                views: article.view_count
            }
            
            return data;
        });
    }

    const getDailyUser = (data =[]) => {
        const users = {
            active : data.dailyuser.activeUsers,
            user: data.dailyuser.totalDailyUsers
        }
        return users;
    }

    const { 
        reportData,
        isLoading,
        isError,
        errorMessage,
        fetchReportList, 
    } = useAnalyticsReport();

    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    React.useEffect(() => {
        fetchReportList();
    }, []);

    React.useEffect(() => {
        if(reportData){
            setActiveUser(getDailyUser(reportData));
        }
    }, [reportData])

    const handleArticleRowClick = (data) => {
        if(!hasPermission("viewArticleList")) return;
        navigate(`/articles/${data._id}/logs`);
    }


    const handleProductRowClick = (data) => {
        if(!hasPermission("viewProductList")) return;
        navigate(`/product-list/${data._id}/logs`);
    }

    
    return (
        (hasPermission('viewActionLogsList') && reportData ) && 
        <SessionBox>
            <SessionBoxHeader>
                <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }} > 
                    <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '3fr 9fr', columnGap: 4 }}>
                        <LabelPieChart key={'userpiechart'} title={toFormattedString(today.toLocaleDateString() + " Active User", "camel")} data={activeUser} label1={activeUser.active} label2={"Total: " + activeUser.user} />
                        <Box sx={{ width: "100%" }}>
                            <Paper sx={{ p: 2, height: 230 }}>
                                <LineChart Title="Users Usage" PointLabel="Total Users" Data={reportData.userstate}  Label="date" Value="totalUsers" />
                            </Paper>
                        </Box>
                        
                    </Box>
                </Box>
            </SessionBoxHeader>
            <SessionBoxContent>
                <Box sx={{ display: 'grid', width: '100%', gridTemplateColumns: '2fr 2fr', columnGap: 4 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }} >
                        <Typography variant="caption">Top Articles</Typography> 
                        <BasicTable
                            isError={isError}
                            isLoading={isLoading}
                            errorMsg={errorMessage}
                            columnsConfig={columns}
                            onError={() => handleOnError()}
                            rowData={createArticleData(reportData)}
                            noPagination={true}
                            handleOnRowClick={handleArticleRowClick}
                        />
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }} >
                        <Typography variant="caption">Top Products</Typography> 
                        <BasicTable
                            isError={isError}
                            isLoading={isLoading}
                            errorMsg={errorMessage}
                            columnsConfig={columns}
                            onError={() => handleOnError()}
                            rowData={createProductData(reportData)}
                            noPagination={true}
                            handleOnRowClick={handleProductRowClick}
                        />
                    </Box>
                    
                </Box>
            </SessionBoxContent>
        </SessionBox>
    )
}

export default LogList;